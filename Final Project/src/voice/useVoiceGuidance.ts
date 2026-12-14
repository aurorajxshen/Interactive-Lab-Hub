/**
 * useVoiceGuidance — free, local voice instructions via the browser Web Speech API.
 *
 *  • Never speaks on initial load. Play is always an explicit press; the optional
 *    "read each new action aloud" preference only reacts to later changes.
 *  • One utterance at a time: every play cancels the previous one.
 *  • The caller cancels on micro-action change, pause, navigation and unmount.
 *  • If speechSynthesis is missing, `supported` is false and the UI hides the controls.
 *  • Voice is an enhancement: every spoken line is also on screen.
 *
 * Matching instructions use bundled Sarah recordings from the teammate repository.
 * Missing or changed wording falls back to browser speech; no API key is used.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { voiceConfig } from '../config/interactionConfig';

interface VoicePrefs {
  voiceURI: string | null;
  autoRead: boolean;
}

function loadPrefs(): VoicePrefs {
  try {
    const raw = localStorage.getItem(voiceConfig.storageKey);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<VoicePrefs> & { recordedVersion?: number };
      return { autoRead: saved.autoRead ?? false, voiceURI: saved.recordedVersion === 1 ? saved.voiceURI ?? null : null };
    }
  } catch {
    /* ignore */
  }
  return { voiceURI: null, autoRead: false };
}

function savePrefs(p: VoicePrefs) {
  try {
    localStorage.setItem(voiceConfig.storageKey, JSON.stringify({ ...p, recordedVersion: 1 }));
  } catch {
    /* ignore */
  }
}

const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

/** Higher is better. English only; novelty voices are excluded. */
export function scoreVoice(v: SpeechSynthesisVoice): number {
  const lang = v.lang.toLowerCase().replace('_', '-');
  if (!lang.startsWith('en')) return -1;
  const name = v.name.toLowerCase();
  if (voiceConfig.avoidNames.some((n) => name === n.toLowerCase() || name.startsWith(`${n.toLowerCase()} `))) return -1;
  let score = 0;
  const pref = voiceConfig.preferredNames.findIndex((n) => name.includes(n.toLowerCase()));
  if (pref >= 0) score += 200 - pref * 8;
  if (/premium|enhanced|natural|neural/.test(name)) score += 60;
  if (v.localService) score += 15; // starts instantly, works offline
  if (lang === 'en-us') score += 12;
  else if (lang === 'en-gb' || lang === 'en-au' || lang === 'en-ca') score += 8;
  if (v.default) score += 4;
  return score;
}

export function useVoiceGuidance() {
  const s = synth();
  const synthSupported = !!s && typeof window !== 'undefined' && 'SpeechSynthesisUtterance' in window;
  const [clips, setClips] = useState<Record<string, { file: string; text: string }>>({});
  const supported = synthSupported || Object.keys(clips).length > 0;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const generation = useRef(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/voice/manifest.json`, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('Voice manifest unavailable'); return r.json(); })
      .then(m => setClips(m.clips ?? {})).catch(() => {});
    return () => controller.abort();
  }, []);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [prefs, setPrefs] = useState<VoicePrefs>(loadPrefs);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const lastPlayRef = useRef(0);
  const uttRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!synthSupported || !s) return;
    const update = () => setVoices(s.getVoices());
    update();
    s.addEventListener?.('voiceschanged', update);
    return () => {
      s.removeEventListener?.('voiceschanged', update);
      s.cancel();
    };
  }, [synthSupported, s]);

  /** English voices, best first */
  const ranked = useMemo(
    () =>
      voices
        .map((v) => ({ v, score: scoreVoice(v) }))
        .filter((x) => x.score >= 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.v),
    [voices],
  );

  const voice = useMemo(() => ranked.find((v) => v.voiceURI === prefs.voiceURI) ?? ranked[0] ?? null, [ranked, prefs.voiceURI]);

  const stop = useCallback(() => {
    generation.current += 1;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    const sy = synth();
    if (uttRef.current) {
      uttRef.current.onend = null;
      uttRef.current.onerror = null;
      uttRef.current = null;
    }
    sy?.cancel();
    setSpeakingKey(null);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const speak = useCallback(
    (text: string, key: string) => {
      const sy = synth();
      if (!supported) return;
      const t = Date.now();
      if (t - lastPlayRef.current < voiceConfig.replayGuardMs) return; // rapid repeat
      lastPlayRef.current = t;
      stop();
      const currentGeneration = generation.current;
      const browserSpeak = () => {
      if (generation.current !== currentGeneration || !sy || !synthSupported) {
        if (generation.current === currentGeneration) setSpeakingKey(null);
        return;
      }
      const u = new SpeechSynthesisUtterance(text);
      u.rate = voiceConfig.rate;
      u.pitch = voiceConfig.pitch;
      u.volume = voiceConfig.volume;
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else u.lang = 'en-US';
      const done = () => {
        if (uttRef.current === u) {
          uttRef.current = null;
          setSpeakingKey(null);
        }
      };
      u.onend = done;
      u.onerror = done;
      uttRef.current = u;
      setSpeakingKey(key);
      sy.speak(u);
      };
      const clip = Object.values(clips).find(c => c.text === text);
      if (prefs.voiceURI !== 'browser' && (!prefs.voiceURI || prefs.voiceURI === 'recorded') && clip) {
        const audio = new Audio(`/voice/${clip.file}`);
        audioRef.current = audio;
        audio.volume = voiceConfig.volume;
        setSpeakingKey(key);
        let failed = false;
        const fallback = () => {
          if (failed || generation.current !== currentGeneration) return;
          failed = true;
          audio.pause();
          audioRef.current = null;
          browserSpeak();
        };
        audio.onended = () => {
          if (audioRef.current === audio) { audioRef.current = null; setSpeakingKey(null); }
        };
        audio.onerror = fallback;
        audio.play().catch(fallback);
      } else browserSpeak();
    },
    [supported, synthSupported, voice, stop, clips, prefs.voiceURI],
  );

  /** Play/stop toggle for one piece of guidance */
  const toggle = useCallback(
    (text: string, key: string) => {
      if (speakingKey === key) stop();
      else speak(text, key);
    },
    [speakingKey, speak, stop],
  );

  const setVoiceURI = useCallback((voiceURI: string | null) => {
    setPrefs((p) => {
      const next = { ...p, voiceURI };
      savePrefs(next);
      return next;
    });
  }, []);

  const setAutoRead = useCallback((autoRead: boolean) => {
    setPrefs((p) => {
      const next = { ...p, autoRead };
      savePrefs(next);
      return next;
    });
  }, []);

  return {
    supported,
    recordedAvailable: Object.keys(clips).length > 0,
    voices: ranked,
    voice,
    speakingKey,
    speaking: speakingKey !== null,
    speak,
    stop,
    toggle,
    autoRead: prefs.autoRead,
    setAutoRead,
    voiceURI: prefs.voiceURI,
    setVoiceURI,
  };
}

export type VoiceGuidance = ReturnType<typeof useVoiceGuidance>;
