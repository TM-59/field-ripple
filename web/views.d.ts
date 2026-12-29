// Read-only observation objects the pages put on window for scripts/smoke.mjs and the
// playability gate. Used only by `tsc --checkJs`; nothing is emitted.

/** window.fieldView: the free observatory (src/observer.c values and the page's controls). */
interface FieldView {
  time: number;
  position: number;
  velocity: number;
  energy: number;
  width: number;
  paused: boolean;
  started: boolean;
  stopped: boolean;
  initialSpeed: number;
  force: number;
  artLoaded: boolean;
  held: string[];
  coach: CoachView;
}

/** What a walk-through card shows (web/coach.mjs view()). */
interface CoachView {
  lesson: string | null;
  step: number;
  seen: string[];
}

/** The C values of "The Flood Line" (enum order of src/line.h, read by name in web/app.mjs). */
interface LineState {
  x: number;
  v: number;
  vRead: number;
  time: number;
  charge: number;
  red: number;
  leg: number;
  scene: number;
  banner: number;
  fails: number;
  from: number;
  target: number;
  remaining: number;
  route: number;
  ford: number;
  count: number;
  wobble: number;
  ending: number;
  loud: number;
  heavy: number;
  command: number;
  redLine: number;
  held: number;
  holdNeed: number;
  leak: number;
  drift: number;
  cue: number;
  parked: number;
  energy: number;
  width: number;
  stopDistance: number;
  motor: number;
  coastV: number;
}

/** One heavy scene as it opened: whether a banner or a loud readout was still showing. */
interface HeavyEntry {
  id: string;
  banner: number;
  loud: number;
  bannerShown: boolean;
}

/** What the reading panel shows (web/story-view.mjs). */
interface StoryShown {
  page: number;
  pages: number;
  kind: string | null;
  who: string;
  /** the words of every page of the scene, one page a line */
  all: string;
  /** address of the picture on screen, '' while there is none */
  art: string;
}

/** window.lineView. */
interface LineView extends Omit<LineState, 'scene'> {
  paused: boolean;
  scene: string | null;
  bannerShown: boolean;
  bannerText: string | null;
  heavyLog: HeavyEntry[];
  /** the words of the page on screen */
  sceneText: string | null;
  /** the page of the open scene (web/story-view.mjs view()), null when no scene is open */
  story: StoryShown | null;
  goalText: string;
  callText: string;
  /** scenes whose Japanese does not match the English one to one (empty: all translated) */
  untranslated: string[];
  coach: CoachView;
  /** class of the result card on the open scene (cleared, dawn, quiet), or null */
  resultKind: string | null;
  resultText: string;
  /** the leg whose mark-held burst is running over the line, 0 when none */
  burstLeg: number;
  /** where the corner gauge was last drawn, null when the gauge is not shown */
  gauge: { x: number; y: number; w: number; h: number } | null;
}

/** The C values of the collision lab (src/pair_web.c), by name. */
interface CollideState {
  time: number;
  start: number;
  end: number;
  energy: number;
  energyTheory: number;
  momentum: number;
  fronts: number;
  left: number;
  right: number;
  shift: number;
  shiftTheory: number;
  omega: number;
  omegaTheory: number;
  gap: number;
  rows: number;
  done: number;
  mode: number;
  param: number;
  speedIn: number;
  speedOut: number;
  separation: number;
  separationTheory: number;
}

/** window.collideView. */
interface CollideView extends Omit<CollideState, 'mode' | 'param'> {
  running: boolean;
  mode: number;
  param: number;
}

type HelpLang = 'ja' | 'en';
/** What web/help.js asks of the game; its header explains each entry. */
interface HelpOptions {
  text: Record<HelpLang, object>;
  icons: string[];
  lang: () => HelpLang;
  setLang: (lang: HelpLang) => void;
  button: () => Element | null;
  pause: (on: boolean) => void;
  place: () => unknown;
  clock: () => number;
  play: () => void;
  extra?: { text: Record<HelpLang, string>; run: () => void }[];
}

/** window.recordsView: read-only status and preview hook for Records and the 5-stage title. */
interface RecordsView {
  percent: number;
  unlocked: number;
  total: number;
  stage: number;
  stageCount: number;
  artSrc: string;
  open: () => void;
  close: () => void;
  previewStage: (stage: number) => Promise<void>;
}

interface Window {
  /** The shared how-to-play page (web/help.js). */
  readonly TmHelp: { mount(options: HelpOptions): { open(): void; close(): void } };
  fieldView?: FieldView;
  lineView?: LineView;
  collideView?: CollideView;
  /** Records and 5-stage title status (web/records.mjs). */
  recordsView?: RecordsView;
  /** The three walk-throughs (web/coach.mjs view()), for scripts/smoke.mjs. */
  coachViews?: { free: CoachView; night: CoachView; collide: CoachView };
  /** The music player (web/bgm.mjs) for scripts/bgm-smoke.mjs. */
  musicView?: BgmView;
  /** Common test hook of the playability gate. */
  __tmGate?: object;
}

/** What the music player asks for and what it plays (web/bgm.mjs). */
interface BgmView {
  cue: { track: string; gain: number };
  want: string | null;
  playing: string;
  gain: number;
  muted: boolean;
  unlocked: boolean;
  running: boolean;
  fetched: string[];
  loaded: string[];
  failed: string[];
  /** Output RMS in dBFS. */
  level: number;
}
