/**
 * Browser SpeechSynthesis helper for Hindi pronunciation
 * with honest detection and fallback when Hindi voices are unavailable.
 * This is device text-to-speech, never presented as a native-speaker recording.
 *
 * Playback is session-guarded: starting a new request or stopping invalidates
 * the previous session, so a cancelled utterance's late onend/onerror can
 * never overwrite the current request's feedback, and any pending
 * `voiceschanged` wait is cleared.
 */

export function pickHindiVoice(voices) {
  if (!Array.isArray(voices)) return null;
  const langOf = (v) => String(v?.lang || "").toLowerCase();
  return (
    voices.find((v) => langOf(v) === "hi-in") ||
    voices.find((v) => langOf(v).startsWith("hi")) ||
    null
  );
}

const FALLBACK_HINT = "Use the transliteration shown with the entry.";

export function getHindiVoiceStatus() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return {
      supported: false,
      hasHindiVoice: false,
      voice: null,
      reason: "SpeechSynthesis is not supported in this browser.",
    };
  }

  const voices = window.speechSynthesis.getVoices();
  const hindiVoice = pickHindiVoice(voices);

  if (hindiVoice) {
    return {
      supported: true,
      hasHindiVoice: true,
      voice: hindiVoice,
      reason: `Using ${hindiVoice.name} (${hindiVoice.lang})`,
    };
  }

  return {
    supported: true,
    hasHindiVoice: false,
    voice: null,
    reason:
      voices.length === 0
        ? `Browser voices are still loading or unavailable. ${FALLBACK_HINT}`
        : `No Hindi (hi-IN) voice is installed in this browser/OS. ${FALLBACK_HINT}`,
  };
}

// --- session state -------------------------------------------------------
let currentSession = 0;
let pendingWait = null; // { session, timer, finish }

function clearPendingWait() {
  if (!pendingWait) return;
  const { timer, finish } = pendingWait;
  pendingWait = null;
  try {
    window.speechSynthesis.removeEventListener?.("voiceschanged", finish);
  } catch {
    // best effort
  }
  if (timer !== undefined) window.clearTimeout?.(timer);
}

function nextSession() {
  currentSession += 1;
  clearPendingWait();
  return currentSession;
}

export function stopSpeech() {
  // Invalidate first: late callbacks from the cancelled utterance are ignored,
  // and a pending voiceschanged wait can no longer start playback.
  nextSession();
  try {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      return true;
    }
  } catch {
    // ignore — reported by caller via return value
  }
  return false;
}

function speakWithVoice(status, text, onResult, session) {
  const emit = (res) => {
    if (session === currentSession) onResult?.(res);
  };

  window.speechSynthesis.cancel();
  const spokenText = String(text || "").split("/")[0].trim();
  const utterance = new SpeechSynthesisUtterance(spokenText);
  utterance.voice = status.voice;
  utterance.lang = status.voice.lang || "hi-IN";
  utterance.rate = 0.9;

  let started = false;
  emit({ ok: true, speaking: false, message: `Starting browser Hindi voice (${status.voice.name})…` });

  const fallbackTimer = window.setTimeout(() => {
    if (!started) {
      emit({
        ok: false,
        speaking: false,
        message: `Audio playback did not start in this browser environment. ${FALLBACK_HINT}`,
      });
    }
  }, 1000);

  utterance.onstart = () => {
    started = true;
    window.clearTimeout(fallbackTimer);
    emit({ ok: true, speaking: true, message: `Playing (${status.voice.name})` });
  };
  utterance.onend = () => {
    started = true;
    window.clearTimeout(fallbackTimer);
    emit({ ok: true, speaking: false, message: "Playback finished." });
  };
  utterance.onerror = (event) => {
    started = true;
    window.clearTimeout(fallbackTimer);
    // Browsers report cancellation as an error on the cancelled utterance;
    // that is not a playback failure.
    if (["interrupted", "canceled", "cancelled"].includes(event?.error)) {
      emit({ ok: true, speaking: false, message: "Playback stopped." });
      return;
    }
    emit({
      ok: false,
      speaking: false,
      message: `Audio playback failed in this browser. ${FALLBACK_HINT}`,
    });
  };

  window.speechSynthesis.speak(utterance);
}

export function speakHindi(text, onResult) {
  const session = nextSession();

  const status = getHindiVoiceStatus();

  if (!status.supported) {
    onResult?.({ ok: false, speaking: false, message: status.reason });
    return;
  }

  if (status.hasHindiVoice) {
    try {
      speakWithVoice(status, text, onResult, session);
    } catch {
      if (session === currentSession) {
        onResult?.({ ok: false, speaking: false, message: "Audio playback is unavailable in this environment." });
      }
    }
    return;
  }

  // Voices commonly arrive asynchronously on first use. If the list is simply
  // empty, wait briefly for `voiceschanged` and retry once before falling back.
  const synth = window.speechSynthesis;
  if (synth.getVoices().length === 0 && typeof synth.addEventListener === "function") {
    onResult?.({ ok: true, speaking: false, message: "Loading browser voices…" });
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (pendingWait?.session === session) pendingWait = null;
      synth.removeEventListener?.("voiceschanged", finish);
      window.clearTimeout(timer);
      if (session !== currentSession) return; // superseded or stopped
      const retry = getHindiVoiceStatus();
      if (retry.hasHindiVoice) {
        try {
          speakWithVoice(retry, text, onResult, session);
        } catch {
          if (session === currentSession) {
            onResult?.({ ok: false, speaking: false, message: "Audio playback is unavailable in this environment." });
          }
        }
      } else {
        onResult?.({ ok: false, speaking: false, message: retry.reason });
      }
    };
    const timer = window.setTimeout(finish, 900);
    pendingWait = { session, timer, finish };
    synth.addEventListener("voiceschanged", finish);
    return;
  }

  onResult?.({ ok: false, speaking: false, message: status.reason });
}
