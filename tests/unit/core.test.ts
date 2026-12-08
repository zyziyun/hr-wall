import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// src/core is shared with future native and mini program shells, so it must not touch the DOM or browser APIs.
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : [];
});

describe('src/core stays platform free', () => {
  it.each(files('src/core'))('%s uses no browser globals or web shell imports', (f) => {
    const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(code).not.toMatch(/\b(window|document|navigator|localStorage|sessionStorage|Blob|HTMLElement|fetch)\b/);
    expect(code).not.toMatch(/from ['"]\.\.\/(app|web)|from ['"]\.\.\/\.\.\/(app|web)/);
  });
});

describe('Radix tokens meet WCAG contrast', async () => {
  const { color, zoneColors, zoneShades, contrast } = await import('../../src/core/tokens');
  it('body and muted text on every background reach 4.5:1', () => {
    for (const bg of [color.bg, color.panel, color.panel2]) {
      expect(contrast(color.text, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.muted, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.link, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.warnText, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.danger, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color.ok, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('white text on zone shades reaches 4.5:1', () => {
    for (const z of zoneShades.slice(1)) expect(contrast(color.onSolid, z)).toBeGreaterThanOrEqual(4.5);
  });
  it('dark labels on the zone track and on amber reach 3:1 for large text', () => {
    for (const z of zoneColors.slice(2)) expect(contrast(color.onBright, z)).toBeGreaterThanOrEqual(3);
    expect(contrast(color.onBright, color.warn)).toBeGreaterThanOrEqual(4.5);
  });
  it('white on the primary button reaches 3:1, and buttons use 19px bold so that counts as large text', () => {
    expect(contrast(color.onSolid, color.primary)).toBeGreaterThanOrEqual(3);
  });
  it('the zone track solids stand out from the lane at 3:1 for UI parts', () => {
    for (const z of zoneColors.slice(2)) expect(contrast(z, color.panel)).toBeGreaterThanOrEqual(3);
  });
});

describe('no stray colors outside the token file', () => {
  it.each(['src/app/app.css', 'src/landing.css', 'src/app/shareImage.ts', 'src/app/tiles.ts', 'src/app/pro.ts', 'src/app/store.ts'])('%s has no hex colors', (f) => {
    expect(readFileSync(f, 'utf8')).not.toMatch(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/);
  });
});
