import { parseHeartRateMeasurement, type HeartRateMeasurement } from '../core/hr/parse';

export type LinkStatus = 'connecting' | 'live' | 'reconnecting' | 'lost' | 'closed';

export interface StrapEvents {
  onMeasurement(m: HeartRateMeasurement): void;
  onStatus(s: LinkStatus, detail?: string): void;
  onBattery(percent: number): void;
}

/** Backoff schedule in ms. After the last entry it keeps retrying at that pace. */
export const RECONNECT_DELAYS_MS = [500, 1000, 2000, 4000, 8000, 15000];
/** After this long without a connection the tile says "lost", but retries continue. */
export const LOST_AFTER_MS = 60000;
const CONNECT_TIMEOUT_MS = 12000;

export function bluetoothSupport(): { supported: boolean; reason?: string } {
  const nav = typeof navigator === 'undefined' ? null : (navigator as Navigator & { bluetooth?: Bluetooth });
  if (!nav || !nav.bluetooth) {
    const ua = nav ? nav.userAgent : '';
    if (/iPhone|iPad|iPod/.test(ua)) return { supported: false, reason: 'ios' };
    if (/Firefox\//.test(ua)) return { supported: false, reason: 'firefox' };
    if (/Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua)) return { supported: false, reason: 'safari' };
    return { supported: false, reason: 'other' };
  }
  if (typeof window !== 'undefined' && !window.isSecureContext) return { supported: false, reason: 'insecure' };
  return { supported: true };
}

export async function adapterAvailable(): Promise<boolean | null> {
  try {
    if (!navigator.bluetooth?.getAvailability) return null;
    return await navigator.bluetooth.getAvailability();
  } catch {
    return null;
  }
}

/** Opens Chrome's device chooser filtered to heart rate straps. */
export async function chooseStrap(): Promise<BluetoothDevice> {
  return navigator.bluetooth.requestDevice({
    filters: [{ services: ['heart_rate'] }],
    optionalServices: ['battery_service'],
  });
}

/** Devices this origin already has permission for, where Chrome exposes getDevices(). */
export async function rememberedStraps(): Promise<BluetoothDevice[]> {
  const bt = navigator.bluetooth as Bluetooth & { getDevices?: () => Promise<BluetoothDevice[]> };
  if (!bt?.getDevices) return [];
  try {
    return await bt.getDevices();
  } catch {
    return [];
  }
}

/** Resolves on the first advertisement, or after `ms`, or at once where Chrome lacks the API. */
export function waitForAdvertisement(device: BluetoothDevice, ms: number): Promise<void> {
  const d = device as BluetoothDevice & { watchAdvertisements?: (o?: { signal?: AbortSignal }) => Promise<void> };
  if (typeof d.watchAdvertisements !== 'function') return Promise.resolve();
  return new Promise((resolve) => {
    const ac = new AbortController();
    const done = () => {
      clearTimeout(t);
      device.removeEventListener('advertisementreceived', done);
      ac.abort();
      resolve();
    };
    const t = setTimeout(done, ms);
    device.addEventListener('advertisementreceived', done);
    d.watchAdvertisements({ signal: ac.signal }).catch(done);
  });
}

function withTimeout<T>(p: Promise<T>, ms: number, what: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${what} timed out`)), ms);
    p.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); },
    );
  });
}

/**
 * One strap. Owns the GATT connection, re-subscribes after every reconnect and never
 * gives up on its own. Only close() stops it.
 */
export class Strap {
  status: LinkStatus = 'connecting';
  private closed = false;
  private attempt = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private char: BluetoothRemoteGATTCharacteristic | null = null;
  private inFlight: Promise<void> | null = null;
  private downSince: number | null = null;
  private readonly onValue = (ev: Event) => {
    const c = ev.target as BluetoothRemoteGATTCharacteristic;
    if (!c.value) return;
    try {
      this.events.onMeasurement(parseHeartRateMeasurement(c.value));
    } catch {
      // A malformed packet is dropped; the next one usually arrives within a second.
    }
  };
  private readonly onDisconnect = () => this.handleDrop('link dropped');

  constructor(readonly device: BluetoothDevice, private events: StrapEvents) {
    device.addEventListener('gattserverdisconnected', this.onDisconnect);
  }

  get id(): string {
    return this.device.id;
  }

  get name(): string {
    return this.device.name || 'Heart rate strap';
  }

  async start(): Promise<void> {
    await this.connectOnce();
  }

  /**
   * For straps remembered from an earlier class: wait briefly for an advertisement so Chrome
   * knows the strap is in range, then connect. If that fails the strap stays on the wall and
   * keeps retrying, instead of being dropped.
   */
  async startOrRetry(): Promise<void> {
    await waitForAdvertisement(this.device, 10000);
    try {
      await this.connectOnce();
    } catch (e) {
      try { this.device.gatt?.disconnect(); } catch { /* ignore */ }
      this.handleDrop(e instanceof Error ? e.message : 'not in range yet');
    }
  }

  private setStatus(s: LinkStatus, detail?: string) {
    this.status = s;
    this.events.onStatus(s, detail);
  }

  /** One attempt at the full chain. Any step that stalls trips a single timeout. */
  private async connectOnce(): Promise<void> {
    if (this.closed) return;
    if (this.inFlight) return this.inFlight;
    this.inFlight = withTimeout(this.connectChain(), CONNECT_TIMEOUT_MS, 'connect').finally(() => {
      this.inFlight = null;
    });
    return this.inFlight;
  }

  private async connectChain(): Promise<void> {
    if (!this.device.gatt) throw new Error('This device has no GATT server');
    if (this.status !== 'reconnecting' && this.status !== 'lost') this.setStatus('connecting');
    const server = await this.device.gatt.connect();
    const service = await server.getPrimaryService('heart_rate');
    const char = await service.getCharacteristic('heart_rate_measurement');
    if (this.char) this.char.removeEventListener('characteristicvaluechanged', this.onValue);
    this.char = char;
    char.addEventListener('characteristicvaluechanged', this.onValue);
    await char.startNotifications();
    if (this.closed) {
      this.teardown();
      return;
    }
    this.attempt = 0;
    this.downSince = null;
    this.setStatus('live');
    this.readBattery(server);
  }

  private async readBattery(server: BluetoothRemoteGATTServer) {
    try {
      const svc = await server.getPrimaryService('battery_service');
      const ch = await svc.getCharacteristic('battery_level');
      const v = await ch.readValue();
      this.events.onBattery(v.getUint8(0));
    } catch {
      // Many straps have no battery service, or Chrome blocks it. Not worth an error.
    }
  }

  private handleDrop(detail: string) {
    if (this.closed) return;
    if (this.downSince === null) this.downSince = Date.now();
    const lost = Date.now() - this.downSince >= LOST_AFTER_MS;
    this.setStatus(lost ? 'lost' : 'reconnecting', detail);
    this.scheduleReconnect();
  }

  private scheduleReconnect() {
    if (this.closed || this.timer) return;
    const delay = RECONNECT_DELAYS_MS[Math.min(this.attempt, RECONNECT_DELAYS_MS.length - 1)];
    this.attempt++;
    this.timer = setTimeout(async () => {
      this.timer = null;
      if (this.inFlight) return; // an attempt is already running; its outcome decides what happens next
      try {
        await this.connectOnce();
      } catch (e) {
        if (this.closed) return;
        try { this.device.gatt?.disconnect(); } catch { /* ignore */ }
        this.handleDrop(e instanceof Error ? e.message : 'reconnect failed');
      }
    }, delay);
  }

  /** Try now instead of waiting for the next backoff step. */
  retryNow() {
    if (this.closed || this.inFlight || this.status === 'live') return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.attempt = 0;
    this.scheduleReconnect();
  }

  private teardown() {
    if (this.char) this.char.removeEventListener('characteristicvaluechanged', this.onValue);
    this.char = null;
    try { this.device.gatt?.disconnect(); } catch { /* ignore */ }
  }

  close() {
    this.closed = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.device.removeEventListener('gattserverdisconnected', this.onDisconnect);
    this.teardown();
    this.setStatus('closed');
  }
}
