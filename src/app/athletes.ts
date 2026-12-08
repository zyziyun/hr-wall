import { now } from '../core/clock';
import type { LinkStatus } from './ble';
import { Accumulator } from '../core/hr/session';
import { maxHrFor, type Profile } from '../core/hr/zones';
import { openAthlete } from './dialogs';
import { $ } from './dom';
import { m, t } from './i18n';
import { updateButtons } from './sessionCtl';
import { app, athletes, session, type Athlete, type Source } from './state';
import { summarizeAthlete } from '../core/summary';
import { applyRanking, buildTile, layoutGrid, renderTile } from './tiles';

const BRAND_NAMES = /^(polar|wahoo|tickr|hrm|coospo|garmin|heart)/i;

export function defaultName(strapName: string) {
  if (strapName && strapName.length <= 24 && !BRAND_NAMES.test(strapName)) return strapName;
  const used = new Set(athletes.map((a) => a.profile.name));
  let i = athletes.length + 1;
  while (used.has(t(m.app.athlete.defaultName, { n: i }))) i++;
  return t(m.app.athlete.defaultName, { n: i });
}

export function addAthlete(id: string, strapName: string, profile: Profile, source: Source): Athlete {
  const a = { id, strapName, profile, source, last: null, status: 'connecting' as LinkStatus, battery: null } as Athlete;
  a.acc = new Accumulator(() => a.profile);
  a.el = buildTile(() => openAthlete(a));
  athletes.push(a);
  $('grid').append(a.el.root);
  layoutGrid();
  applyRanking();
  updateButtons();
  renderTile(a, now());
  return a;
}

export function removeAthlete(a: Athlete) {
  if (session.state !== 'idle' && a.acc.stats.countedSeconds > 0) {
    app.departed.push({ ...summarizeAthlete(a.profile, a.strapName, maxHrFor(a.profile), a.acc.stats), leftEarly: true });
  }
  if (a.source.kind === 'ble') a.source.strap.close();
  a.el.root.remove();
  athletes.splice(athletes.indexOf(a), 1);
  layoutGrid();
  applyRanking();
  updateButtons();
}

/** The one path every heart rate takes, from a real strap or the demo. */
export function ingest(a: Athlete, bpm: number, contact: boolean | null) {
  if (bpm < 25 || bpm > 250) return; // physiologically implausible, usually a strap warming up
  const t = now();
  a.last = { bpm, t, contact };
  a.acc.add(bpm, t, session.state === 'running');
}

export function setStatus(a: Athlete, s: LinkStatus) {
  a.status = s;
  if (s !== 'live') {
    a.acc.breakChain();
    a.last = null;
  }
}
