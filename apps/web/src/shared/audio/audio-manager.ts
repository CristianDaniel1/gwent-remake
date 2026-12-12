import { assets } from '@/shared/lib/assets';
import { reportError } from '@/shared/lib/report-error';
import { SOUNDS } from '../data/sounds';
import type { SoundKey } from '../interfaces/audio';

const buffers = new Map<SoundKey, Promise<AudioBuffer | undefined>>();
let context: AudioContext | undefined;
let enabled = true;
let volume = 0.5;

const decode = async (audio: AudioContext, key: SoundKey): Promise<AudioBuffer | undefined> => {
  try {
    const response = await fetch(assets.sfx(key));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = await response.arrayBuffer();
    const buffer = await audio.decodeAudioData(bytes);
    return buffer;
  } catch (error) {
    reportError(`audio: load ${key}`, error);
    buffers.delete(key);
    return undefined;
  }
};

const bufferOf = (audio: AudioContext, key: SoundKey): Promise<AudioBuffer | undefined> => {
  let buffer = buffers.get(key);
  if (!buffer) {
    buffer = decode(audio, key);
    buffers.set(key, buffer);
  }
  return buffer;
};

const audioContext = (): AudioContext | undefined => {
  if (context) return context;
  if (typeof AudioContext === 'undefined') return undefined;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return undefined;
  const created = new AudioContext();
  context = created;
  for (const key of SOUNDS) void bufferOf(created, key);
  return created;
};

const canStart = async (audio: AudioContext): Promise<boolean> => {
  if (audio.state === 'running') return true;
  try {
    await audio.resume();
    return true;
  } catch (error) {
    reportError('audio: resume', error);
    return false;
  }
};

const start = async (audio: AudioContext, key: SoundKey) => {
  const ready = await canStart(audio);
  if (!ready) return;
  const buffer = await bufferOf(audio, key);
  if (!buffer) return;
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = buffer;
  gain.gain.value = volume;
  source.connect(gain).connect(audio.destination);
  source.start();
};

/** Plays the sound effects with the configured volume. */
export const sfx = {
  /**
   * Applies the sound settings.
   *
   * @param options - Whether sounds play and their volume, from 0 to 1.
   */
  configure(options: { enabled: boolean; volume: number }) {
    enabled = options.enabled;
    volume = Math.min(1, Math.max(0, options.volume));
  },
  /**
   * Plays a sound effect; overlapping calls play on top of each other.
   *
   * @param key - Sound to play.
   */
  play(key: SoundKey) {
    if (!enabled || volume === 0) return;
    const audio = audioContext();
    if (!audio) return;
    void start(audio, key);
  },
};
