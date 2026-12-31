// Authentic Open-Source Orchestral BGM (1.2s smooth crossfade) & Recorded CC0 RPG SFX

export type BgmTheme = 'hogwarts_main' | 'home_cozy' | 'village_tavern' | 'mystery_night';

export type SfxId =
  | 'ui_click'
  | 'ui_hover'
  | 'page_turn'
  | 'wax_seal'
  | 'door_knock'
  | 'coin_galleon'
  | 'magic_chime'
  | 'map_whoosh'
  | 'spell_cast';

const BGM_URLS: Record<BgmTheme, string> = {
  hogwarts_main: '/assets/audio/bgm_hogwarts_main.mp3',
  home_cozy: '/assets/audio/bgm_home_cozy.mp3',
  village_tavern: '/assets/audio/bgm_village_tavern.mp3',
  mystery_night: '/assets/audio/bgm_mystery_night.mp3',
};

const SFX_URLS: Record<SfxId, string> = {
  ui_click: '/assets/audio/sfx_ui_click.mp3',
  ui_hover: '/assets/audio/sfx_ui_hover.mp3',
  page_turn: '/assets/audio/sfx_page_turn.mp3',
  wax_seal: '/assets/audio/sfx_wax_seal.mp3',
  door_knock: '/assets/audio/sfx_door_knock.mp3',
  coin_galleon: '/assets/audio/sfx_coin_galleon.mp3',
  magic_chime: '/assets/audio/sfx_magic_chime.mp3',
  map_whoosh: '/assets/audio/sfx_map_whoosh.mp3',
  spell_cast: '/assets/audio/sfx_spell_cast.mp3',
};

const MUTE_STORAGE_KEY = 'doki_deck_hogwarts_audio_muted_v1';
const BGM_TARGET_VOLUME = 0.35;
const SFX_BASE_VOLUME = 0.55;
const CROSSFADE_MS = 1200;

export function resolveLocationBgmTheme(locationId: string): BgmTheme {
  switch (locationId) {
    case 'diagon_alley':
    case 'hogsmeade':
      return 'village_tavern';
    case 'hagrid_hut':
    case 'greenhouses':
      return 'home_cozy';
    case 'astronomy_tower':
    case 'whomping_willow':
    case 'forbidden_forest':
      return 'mystery_night';
    default:
      return 'hogwarts_main';
  }
}

class DeckAudioEngine {
  private muted = false;
  private unlocked = false;
  private desiredTheme: BgmTheme = 'hogwarts_main';
  private activeTheme: BgmTheme | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private fadingAudio: HTMLAudioElement | null = null;
  private fadeRaf: number | null = null;
  private sfxCache: Partial<Record<SfxId, HTMLAudioElement>> = {};
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
      } catch {
        this.muted = false;
      }

      const unlockOnce = () => {
        if (this.unlocked) return;
        this.unlocked = true;
        if (!this.muted) {
          this.startOrCrossfade(this.desiredTheme);
        }
        window.removeEventListener('pointerdown', unlockOnce, true);
        window.removeEventListener('keydown', unlockOnce, true);
      };
      window.addEventListener('pointerdown', unlockOnce, { capture: true, passive: true });
      window.addEventListener('keydown', unlockOnce, { capture: true, passive: true });

      (window as unknown as Record<string, unknown>).__deckAudio = this;
    }
  }

  private emit(): void {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore listener errors
      }
    });
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isBgmPlaying(): boolean {
    return !this.muted;
  }

  public getCurrentTheme(): BgmTheme {
    return this.desiredTheme;
  }

  public setMuted(nextMuted: boolean): void {
    if (this.muted === nextMuted) return;
    this.muted = nextMuted;
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, nextMuted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (nextMuted) {
      this.cancelFade();
      if (this.activeAudio) {
        this.activeAudio.pause();
      }
      if (this.fadingAudio) {
        this.fadingAudio.pause();
        this.fadingAudio = null;
      }
    } else {
      this.unlocked = true;
      if (this.activeAudio && this.activeTheme === this.desiredTheme) {
        this.activeAudio.volume = BGM_TARGET_VOLUME;
        this.activeAudio.play().catch(() => {});
      } else {
        this.startOrCrossfade(this.desiredTheme);
      }
    }
    this.emit();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public toggleBgm(): boolean {
    this.setMuted(!this.muted);
    return !this.muted;
  }

  public startBgm(): void {
    this.unlocked = true;
    if (this.muted) {
      this.setMuted(false);
    } else {
      this.startOrCrossfade(this.desiredTheme);
    }
  }

  public stopBgm(): void {
    this.setMuted(true);
  }

  public setTheme(theme: BgmTheme): void {
    if (this.desiredTheme === theme && this.activeTheme === theme) {
      if (this.unlocked && !this.muted && this.activeAudio && this.activeAudio.paused) {
        this.activeAudio.play().catch(() => {});
      }
      return;
    }
    this.desiredTheme = theme;
    this.emit();
    if (this.unlocked && !this.muted) {
      this.startOrCrossfade(theme);
    }
  }

  private cancelFade(): void {
    if (this.fadeRaf !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.fadeRaf);
      this.fadeRaf = null;
    }
  }

  private startOrCrossfade(theme: BgmTheme): void {
    if (typeof window === 'undefined' || this.muted) return;

    if (this.activeTheme === theme && this.activeAudio) {
      if (this.activeAudio.paused) {
        this.activeAudio.volume = BGM_TARGET_VOLUME;
        this.activeAudio.play().catch(() => {});
      }
      return;
    }

    this.cancelFade();
    if (this.fadingAudio) {
      this.fadingAudio.pause();
      this.fadingAudio = null;
    }

    const outgoing = this.activeAudio;
    const outgoingStartVol = outgoing ? outgoing.volume : 0;

    const incoming = new Audio(BGM_URLS[theme]);
    incoming.loop = true;
    incoming.preload = 'auto';
    incoming.volume = outgoing ? 0 : BGM_TARGET_VOLUME;

    this.activeTheme = theme;
    this.activeAudio = incoming;
    this.fadingAudio = outgoing;

    const playPromise = incoming.play();
    if (playPromise) {
      playPromise.catch(() => {});
    }

    if (!outgoing) return;

    const startTime = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / CROSSFADE_MS);
      const easeIn = Math.sin((t * Math.PI) / 2);
      const easeOut = Math.cos((t * Math.PI) / 2);

      if (this.activeAudio === incoming && !this.muted) {
        incoming.volume = Math.max(0, Math.min(1, BGM_TARGET_VOLUME * easeIn));
      }
      outgoing.volume = Math.max(0, Math.min(1, outgoingStartVol * easeOut));

      if (t < 1 && !this.muted) {
        this.fadeRaf = window.requestAnimationFrame(step);
      } else {
        outgoing.pause();
        outgoing.currentTime = 0;
        if (this.fadingAudio === outgoing) {
          this.fadingAudio = null;
        }
        if (this.activeAudio === incoming && !this.muted) {
          incoming.volume = BGM_TARGET_VOLUME;
        }
        this.fadeRaf = null;
      }
    };
    this.fadeRaf = window.requestAnimationFrame(step);
  }

  public playSfx(id: SfxId, volumeScale = 1): void {
    if (typeof window === 'undefined' || this.muted) return;
    this.unlocked = true;
    try {
      let base = this.sfxCache[id];
      if (!base) {
        base = new Audio(SFX_URLS[id]);
        base.preload = 'auto';
        this.sfxCache[id] = base;
      }
      const inst = base.cloneNode(true) as HTMLAudioElement;
      inst.volume = Math.max(0, Math.min(1, SFX_BASE_VOLUME * volumeScale));
      inst.play().catch(() => {});
    } catch {
      // ignore playback failures
    }
  }

  public playClick(): void { this.playSfx('ui_click', 0.72); }
  public playHover(): void { this.playSfx('ui_hover', 0.45); }
  public playPageTurn(): void { this.playSfx('page_turn', 0.85); }
  public playWaxSeal(): void { this.playSfx('wax_seal', 0.92); }
  public playDoorKnock(): void { this.playSfx('door_knock', 0.95); }
  public playCoin(): void { this.playSfx('coin_galleon', 0.88); }
  public playMagicChime(): void { this.playSfx('magic_chime', 0.82); }
  public playMapWhoosh(): void { this.playSfx('map_whoosh', 0.75); }
  public playSpellCast(_pitch?: number): void { this.playSfx('spell_cast', 0.82); }

  // Backward-compatible aliases so every card uses recorded CC0 SFX
  public playChime(_freq?: number): void { this.playClick(); }
  public playFanfare(): void { this.playMagicChime(); }
  public playRuneClick(): void { this.playClick(); }
  public playBubble(): void { this.playSpellCast(); }
  public playParry(): void { this.playMagicChime(); }
}

export const deckAudio = new DeckAudioEngine();
