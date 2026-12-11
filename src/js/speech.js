/**
 * Browser SpeechSynthesis helper for Hindi pronunciation
 * with honest detection and fallback when Hindi voices are unavailable.
 */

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
  const hindiVoice =
    voices.find((v) => v.lang && v.lang.toLowerCase() === "hi-in") ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("hi"));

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
        ? "Browser voices are still loading or unavailable. Use the transliteration guide below."
        : "No Hindi (hi-IN) voice is installed in this browser/OS. Use the transliteration guide below.",
  };
}

export function speakHindi(text, onResult) {
  const status = getHindiVoiceStatus();

  if (!status.supported) {
    onResult?.({ ok: false, message: status.reason });
    return;
  }

  if (!status.hasHindiVoice) {
    onResult?.({ ok: false, message: status.reason });
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const spokenText = String(text || "").split("/")[0].trim();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.voice = status.voice;
    utterance.lang = status.voice.lang || "hi-IN";
    utterance.rate = 0.9;

    let started = false;
    onResult?.({ ok: true, speaking: false, message: `Starting Hindi audio (${status.voice.name})…` });

    const fallbackTimer = window.setTimeout(() => {
      if (!started) {
        onResult?.({
          ok: false,
          speaking: false,
          message:
            "Audio playback did not start in this browser environment. Refer to the transliteration guide above.",
        });
      }
    }, 1000);

    utterance.onstart = () => {
      started = true;
      window.clearTimeout(fallbackTimer);
      onResult?.({ ok: true, speaking: true, message: `Playing (${status.voice.name})` });
    };
    utterance.onend = () => {
      started = true;
      window.clearTimeout(fallbackTimer);
      onResult?.({ ok: true, speaking: false, message: "Playback finished." });
    };
    utterance.onerror = () => {
      started = true;
      window.clearTimeout(fallbackTimer);
      onResult?.({
        ok: false,
        speaking: false,
        message: "Audio playback failed in this browser. Refer to the transliteration guide above.",
      });
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    onResult?.({
      ok: false,
      speaking: false,
      message: "Audio playback is unavailable in this environment.",
    });
  }
}
