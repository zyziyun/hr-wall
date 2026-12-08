import { ZONE_COLORS } from '../core/hr/zones';
import { color } from '../core/tokens';
import { byEffort, classLength, type SessionSummary } from '../core/summary';
import type { Brand } from './store';
import { LANG_TAG } from '../core/i18n';
import { locale, m, t, tp } from './i18n';

const W = 1080;
const ROW = 150;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    if (!src) return res(null);
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
}

function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}

/** Draws the post-class card. Demo sessions always carry a banner and a watermark. */
export async function renderShareImage(s: SessionSummary, brand: Brand, opts: { pro: boolean }): Promise<Blob> {
  const n = Math.max(1, s.athletes.length);
  const top = s.demo ? 330 : 260;
  const H = top + n * ROW + 140;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const accent = opts.pro && brand.accent ? brand.accent : color.accent;
  const font = (w: number, px: number) => `${w} ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

  ctx.fillStyle = color.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 10);

  const I = m.app.image;
  let y = 40;
  if (s.demo) {
    ctx.fillStyle = color.warn;
    ctx.fillRect(0, 10, W, 70);
    ctx.fillStyle = color.onBright;
    ctx.font = font(800, 30);
    ctx.textBaseline = 'middle';
    ctx.fillText(fit(ctx, I.demoBand, W - 96), 48, 45);
    y = 110;
  }

  const logo = opts.pro ? await loadImage(brand.logo) : null;
  let x = 48;
  ctx.textBaseline = 'top';
  if (logo) {
    const lh = 72;
    const lw = Math.min(200, (logo.width / logo.height) * lh);
    ctx.drawImage(logo, x, y, lw, lh);
    x += lw + 24;
  }
  ctx.fillStyle = color.text;
  ctx.font = font(800, 54);
  const title = (opts.pro && brand.gymName) || I.title;
  ctx.fillText(fit(ctx, title, W - x - 48), x, y);
  ctx.fillStyle = color.muted;
  ctx.font = font(500, 30);
  const d = new Date(s.startedAt);
  const tag = LANG_TAG[locale];
  const when = d.toLocaleDateString(tag, { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' +
    d.toLocaleTimeString(tag, { hour: 'numeric', minute: '2-digit' });
  const S = m.app.summary;
  const line = t(I.line, { when, length: classLength(s.durationSec, S), athletes: tp(s.athletes.length, { one: S.athletes_one, other: S.athletes_other }) });
  ctx.fillText(fit(ctx, line, W - x - 48), x, y + 70);

  y = top - 40;
  ctx.font = font(600, 22);
  ctx.fillStyle = color.muted;
  ctx.fillText(I.avg, 520, y);
  ctx.fillText(I.peak, 640, y);
  ctx.fillText(I.effort, 770, y);
  ctx.fillText(I.kcal, 930, y);

  for (const a of byEffort(s.athletes)) {
    y += 40;
    ctx.fillStyle = color.text;
    ctx.font = font(700, 40);
    ctx.fillText(fit(ctx, a.name, 440), 48, y);
    if (a.leftEarly) {
      ctx.font = font(700, 28);
      ctx.fillStyle = color.muted;
      ctx.fillText(S.leftEarly, 48, y + 46);
      ctx.fillStyle = color.text;
    }
    ctx.font = font(700, 40);
    ctx.fillText(a.avgBpm ? String(a.avgBpm) : '--', 520, y);
    ctx.fillText(a.peakBpm ? String(a.peakBpm) : '--', 640, y);
    ctx.fillText(a.effortMinutes.toFixed(1), 770, y);
    ctx.fillText((a.kcalRough ? '~' : '') + String(Math.round(a.kcal)), 930, y);
    const total = a.zoneMinutes.reduce((p, q) => p + q, 0);
    const bx = 48, by = y + 62, bw = W - 96, bh = 22;
    ctx.fillStyle = color.panel2;
    ctx.fillRect(bx, by, bw, bh);
    if (total > 0) {
      let cx = bx;
      a.zoneMinutes.forEach((min, z) => {
        const w = (min / total) * bw;
        ctx.fillStyle = ZONE_COLORS[z];
        ctx.fillRect(cx, by, w, bh);
        cx += w;
      });
    }
    y += ROW - 40;
  }

  y = H - 100;
  ctx.font = font(500, 22);
  ctx.fillStyle = color.muted;
  const kx = 48;
  [I.rest, 'Z1', 'Z2', 'Z3', 'Z4', 'Z5'].forEach((label, z) => {
    const lx = kx + z * 110;
    ctx.fillStyle = ZONE_COLORS[z];
    ctx.fillRect(lx, y + 4, 18, 18);
    ctx.fillStyle = color.muted;
    ctx.fillText(label, lx + 26, y);
  });
  if (s.athletes.some((a) => a.kcalRough)) {
    ctx.fillStyle = color.muted;
    ctx.fillText(fit(ctx, I.rough, W - 720 - 48), 720, y);
  }
  if (!opts.pro) {
    ctx.fillStyle = color.muted;
    ctx.font = font(600, 24);
    ctx.fillText(I.footer, 48, H - 50);
  }

  if (s.demo) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 7);
    ctx.font = font(900, 150);
    ctx.fillStyle = `${color.warn}1f`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(I.watermark, 0, 0);
    ctx.restore();
  }

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('image export failed'))), 'image/png'));
}
