/**
 * Installs a fake navigator.bluetooth before the page loads. It behaves like Chrome's
 * Web Bluetooth objects closely enough to drive the real Strap class: GATT connect,
 * heart_rate service, 0x2A37 notifications as DataView, gattserverdisconnected.
 * window.__fake lets the test send packets, drop the link and block reconnects.
 */
export function installFakeBluetooth() {
  class FakeChar extends EventTarget {
    value: DataView | null = null;
    notifying = false;
    async startNotifications() { this.notifying = true; return this; }
    emit(bytes: number[]) {
      if (!this.notifying) return;
      const buf = new Uint8Array([0xee, ...bytes]).buffer; // offset 1 on purpose, like a shared buffer
      this.value = new DataView(buf, 1, bytes.length);
      this.dispatchEvent(new Event('characteristicvaluechanged'));
    }
  }
  class FakeDevice extends EventTarget {
    char = new FakeChar();
    connected = false;
    failConnects = 0;
    hangNext = 0;
    gatt: unknown;
    constructor(public id: string, public name: string) {
      super();
      const dev = this;
      const server = {
        get connected() { return dev.connected; },
        async getPrimaryService(svc: string) {
          if (svc === 'heart_rate' && dev.hangNext > 0) { dev.hangNext--; return new Promise(() => {}); }
          if (svc !== 'heart_rate') throw new DOMException('no service', 'NotFoundError');
          return { getCharacteristic: async () => dev.char };
        },
      };
      this.gatt = {
        get connected() { return dev.connected; },
        async connect() {
          if (dev.failConnects > 0) { dev.failConnects--; throw new DOMException('fail', 'NetworkError'); }
          dev.connected = true;
          return server;
        },
        disconnect() { dev.connected = false; },
      };
    }
    drop(failNext = 0) {
      this.connected = false;
      this.char.notifying = false;
      this.failConnects = failNext;
      this.dispatchEvent(new Event('gattserverdisconnected'));
    }
  }
  const devices: FakeDevice[] = [];
  let n = 0;
  /** Straps paired after this many already work will refuse to connect, like a laptop at its radio limit. */
  let radioLimit = Infinity;
  const bt = {
    async getAvailability() { return true; },
    async requestDevice() {
      n++;
      const d = new FakeDevice(`fake-${n}`, `Polar H10 ${1000 + n}`);
      if (devices.length >= radioLimit) d.failConnects = 1000;
      devices.push(d);
      return d;
    },
  };
  Object.defineProperty(navigator, 'bluetooth', { value: bt, configurable: true });
  (window as unknown as { __fake: unknown }).__fake = {
    devices,
    send(i: number, bytes: number[]) { devices[i].char.emit(bytes); },
    drop(i: number, failNext = 0) { devices[i].drop(failNext); },
    setRadioLimit(k: number) { radioLimit = k; },
  };
}

export function removeBluetooth() {
  Object.defineProperty(navigator, 'bluetooth', { value: undefined, configurable: true });
}
