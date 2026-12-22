import Phaser from 'phaser';
import { AUDIO, MUSIC, SOUNDS, type MusicId, type SoundId } from '../config/audio';
import type { Settings } from '../platform/saveData';
import type { GameEventType } from './events';

/** Vilket ljud som hör till vad som händer i spelet. */
export const EVENT_SOUNDS: Partial<Record<GameEventType, SoundId>> = {
  kast: 'kast',
  hornstöt: 'hornstot',
  varning: 'varning',
  fiendeträff: 'traff',
  bossTräff: 'traff',
  fiendeDöd: 'besegrad',
  kross: 'kross',
  spelareTräff: 'skada',
  spelareDöd: 'dod',
  mynt: 'mynt',
  föremål: 'foremal',
  bossKommer: 'varning',
  gyttja: 'plask',
  plask: 'plask',
  isbrott: 'isbrott',
  bossDöd: 'seger',
};

/** Spelar musik och ljudeffekter enligt spelarens inställningar. */
export class AudioSystem {
  private readonly game: Phaser.Game;
  private readonly settings: () => Settings;
  private readonly lastPlayed = new Map<SoundId, number>();
  private wanted: MusicId | null = null;
  private playing: { id: MusicId; sound: Phaser.Sound.BaseSound } | null = null;

  constructor(game: Phaser.Game, settings: () => Settings) {
    this.game = game;
    this.settings = settings;
    // Webbläsaren släpper fram ljud först när spelaren har tryckt någonstans.
    game.events.once(Phaser.Core.Events.READY, () => {
      game.sound.once(Phaser.Sound.Events.UNLOCKED, () => this.refresh());
    });
  }

  play(id: SoundId): void {
    const { sound, cache } = this.game;
    if (!this.settings().sfx || sound.locked || !cache.audio.exists(`ljud-${id}`)) return;
    const now = performance.now() / 1000;
    const { volume, gap } = SOUNDS[id];
    if (now - (this.lastPlayed.get(id) ?? -1) < gap) return;
    this.lastPlayed.set(id, now);
    sound.play(`ljud-${id}`, { volume });
  }

  /** Byter låt. Samma låt fortsätter utan avbrott. Null tystar musiken. */
  music(id: MusicId | null): void {
    this.wanted = id;
    this.refresh();
  }

  /** Anpassar musiken efter inställningarna och vad som är laddat. */
  refresh(): void {
    const id = this.settings().music ? this.wanted : null;
    if (this.playing?.id === id) return;
    this.stop();
    const { sound, cache } = this.game;
    if (id === null || sound.locked || !cache.audio.exists(`musik-${id}`)) return;
    const { seconds: duration, volume } = MUSIC[id];
    const track = sound.add(`musik-${id}`);
    track.addMarker({
      name: 'slinga',
      start: AUDIO.loopStart,
      duration,
      config: { loop: true, volume },
    });
    track.play('slinga');
    this.playing = { id, sound: track };
  }

  private stop(): void {
    const old = this.playing?.sound;
    this.playing = null;
    if (!old) return;
    const scene = this.game.scene.getScenes(true)[0];
    if (!scene) {
      old.destroy();
      return;
    }
    scene.tweens.add({
      targets: old,
      volume: 0,
      duration: AUDIO.fadeOut,
      onComplete: () => old.destroy(),
      // Om scenen byts mitt i nedtoningen ska musiken ändå tystna.
      onStop: () => old.destroy(),
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => old.destroy());
  }
}
