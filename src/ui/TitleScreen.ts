/**
 * TitleScreen - title overlay, briefing panels, and persisted settings.
 */
export interface TitleSettings {
  masterVolume: number;
  horrorIntensity: number;
  lookSensitivity: number;
  reducedMotion: boolean;
}

const SETTINGS_KEY = 'outer-breach-settings';

const DEFAULT_SETTINGS: TitleSettings = {
  masterVolume: 0.8,
  horrorIntensity: 1,
  lookSensitivity: 1,
  reducedMotion: false,
};

const HORROR_LEVELS = [0.55, 1, 1.35] as const;

function loadSettings(): TitleSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<TitleSettings>;
    return {
      masterVolume: parsed.masterVolume ?? DEFAULT_SETTINGS.masterVolume,
      horrorIntensity: parsed.horrorIntensity ?? DEFAULT_SETTINGS.horrorIntensity,
      lookSensitivity: parsed.lookSensitivity ?? DEFAULT_SETTINGS.lookSensitivity,
      reducedMotion: parsed.reducedMotion ?? DEFAULT_SETTINGS.reducedMotion,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export class TitleScreen {
  private onStart: () => void;
  private onSettingsChange?: (settings: TitleSettings) => void;
  private overlay: HTMLDivElement;
  private button: HTMLButtonElement;
  private settings: TitleSettings;
  private _started = false;

  constructor(onStart: () => void, onSettingsChange?: (settings: TitleSettings) => void) {
    this.onStart = onStart;
    this.onSettingsChange = onSettingsChange;
    this.settings = loadSettings();
    this.overlay = document.getElementById('title-screen') as HTMLDivElement;
    this.button = document.getElementById('btn-enter') as HTMLButtonElement;

    this.button.addEventListener('click', this.handleClick);
    this.bindPanels();
    this.bindSettings();
    this.emitSettings();
  }

  private bindPanels(): void {
    const howButton = document.getElementById('btn-how-to') as HTMLButtonElement;
    const settingsButton = document.getElementById('btn-settings') as HTMLButtonElement;
    howButton?.addEventListener('click', () => this.showPanel('how-to-panel'));
    settingsButton?.addEventListener('click', () => this.showPanel('settings-panel'));

    const closeButtons = document.querySelectorAll<HTMLButtonElement>('[data-close-panel]');
    for (const close of closeButtons) {
      close.addEventListener('click', () => {
        const panelId = close.dataset.closePanel;
        if (panelId) document.getElementById(panelId)?.classList.add('hidden');
      });
    }
  }

  private bindSettings(): void {
    const volume = document.getElementById('setting-volume') as HTMLInputElement;
    const horror = document.getElementById('setting-horror') as HTMLDivElement;
    const horrorButtons = [...horror.querySelectorAll<HTMLButtonElement>('[data-horror-level]')];
    const look = document.getElementById('setting-look') as HTMLInputElement;
    const reduced = document.getElementById('setting-reduced-motion') as HTMLInputElement;

    volume.value = String(Math.round(this.settings.masterVolume * 100));
    look.value = String(Math.round(this.settings.lookSensitivity * 100));
    reduced.checked = this.settings.reducedMotion;

    const update = () => {
      this.settings = {
        masterVolume: Number(volume.value) / 100,
        horrorIntensity: this.settings.horrorIntensity,
        lookSensitivity: Number(look.value) / 100,
        reducedMotion: reduced.checked,
      };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
      this.syncHorrorButtons(horrorButtons);
      this.emitSettings();
    };

    this.syncHorrorButtons(horrorButtons);
    for (const button of horrorButtons) {
      button.addEventListener('click', () => {
        const level = Number(button.dataset.horrorLevel ?? 1);
        this.settings.horrorIntensity = HORROR_LEVELS[level] ?? 1;
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
        this.syncHorrorButtons(horrorButtons);
        this.emitSettings();
      });
    }

    volume.addEventListener('input', update);
    look.addEventListener('input', update);
    reduced.addEventListener('change', update);
  }

  private syncHorrorButtons(buttons: HTMLButtonElement[]): void {
    let nearest = 1;
    HORROR_LEVELS.forEach((value, index) => {
      const bestDist = Math.abs(HORROR_LEVELS[nearest] - this.settings.horrorIntensity);
      const nextDist = Math.abs(value - this.settings.horrorIntensity);
      if (nextDist < bestDist) nearest = index;
    });

    for (const button of buttons) {
      button.classList.toggle('active', Number(button.dataset.horrorLevel) === nearest);
    }
  }

  private showPanel(panelId: string): void {
    for (const panel of document.querySelectorAll('.title-panel')) {
      panel.classList.add('hidden');
    }
    document.getElementById(panelId)?.classList.remove('hidden');
  }

  private emitSettings(): void {
    document.body.classList.toggle('reduced-motion', this.settings.reducedMotion);
    this.onSettingsChange?.(this.settings);
  }

  private handleClick = () => {
    if (this._started) return;
    this._started = true;

    this.overlay.style.transition = 'opacity 1.5s ease';
    this.overlay.style.opacity = '0';

    setTimeout(() => {
      this.overlay.classList.remove('active');
      this.overlay.classList.add('hidden');
      this.onStart();
    }, 1500);
  };

  get currentSettings(): TitleSettings {
    return this.settings;
  }

  get started(): boolean {
    return this._started;
  }
}
