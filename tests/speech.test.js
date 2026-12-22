import test from "node:test";
import assert from "node:assert/strict";

// No window is defined at import time: status must report unsupported, not throw.
const speech = await import("../src/js/speech.js");

test("pickHindiVoice: exact hi-IN wins, any hi-* is next, null otherwise", () => {
  assert.equal(speech.pickHindiVoice(undefined), null);
  assert.equal(speech.pickHindiVoice([]), null);
  assert.equal(speech.pickHindiVoice([{ lang: "en-US", name: "A" }]), null);
  assert.equal(speech.pickHindiVoice([{ lang: "hi-IN", name: "B" }]).name, "B");
  assert.equal(speech.pickHindiVoice([{ lang: "en-US", name: "A" }, { lang: "hi-IN", name: "B" }]).name, "B");
  assert.equal(speech.pickHindiVoice([{ lang: "HI-in", name: "C" }]).name, "C");
  assert.equal(speech.pickHindiVoice([{ lang: "hi-Deva", name: "D" }]).name, "D");
  assert.equal(speech.pickHindiVoice([{}]), null);
});

test("fallback: no speechSynthesis → honest unsupported message via callback", () => {
  const status = speech.getHindiVoiceStatus();
  assert.equal(status.supported, false);
  let result = null;
  speech.speakHindi("अच्छा", (r) => { result = r; });
  assert.equal(result.ok, false);
  assert.match(result.message, /not supported/i);
  assert.equal(speech.stopSpeech(), false);
});

function mockSynthesis({ voices = [{ lang: "hi-IN", name: "Lekha" }] } = {}) {
  const utterances = [];
  const listeners = new Set();
  const state = { voices, cancelled: 0 };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; }
  };
  globalThis.window = {
    speechSynthesis: {
      getVoices: () => state.voices,
      cancel: () => { state.cancelled += 1; },
      speak: (u) => { utterances.push(u); },
      addEventListener: (name, fn) => { if (name === "voiceschanged") listeners.add(fn); },
      removeEventListener: (name, fn) => { listeners.delete(fn); },
    },
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (id) => clearTimeout(id),
  };
  return { utterances, listeners, state, fireVoicesChanged: () => [...listeners].forEach((fn) => fn()) };
}

test("regression: cancelled utterance A cannot overwrite playback B; cancellation is not reported as failure", async () => {
  const mock = mockSynthesis();
  const logA = [];
  const logB = [];
  speech.speakHindi("अच्छा", (r) => logA.push(r));
  const uttA = mock.utterances[0];
  uttA.onstart?.();
  speech.speakHindi("मस्त", (r) => logB.push(r)); // cancels A, starts B
  const uttB = mock.utterances[1];
  // Browser fires late error/end on the cancelled A.
  uttA.onerror?.({ error: "interrupted" });
  uttA.onend?.();
  uttB.onstart?.();

  assert.deepEqual(logB.map((r) => r.speaking), [false, true]);
  assert.ok(logB.every((r) => r.ok), "B must never see A's cancellation as a failure");
  assert.ok(!logA.some((r) => /failed/i.test(r.message)), "A's stale failure must not be reported");
  assert.match(logB.at(-1).message, /Playing/);
});

test("stopSpeech invalidates the session: late utterance events produce no callbacks", () => {
  const mock = mockSynthesis();
  const log = [];
  speech.speakHindi("अच्छा", (r) => log.push(r));
  const utt = mock.utterances[0];
  utt.onstart?.();
  assert.equal(speech.stopSpeech(), true);
  const countAtStop = log.length;
  utt.onend?.();
  utt.onerror?.({ error: "interrupted" });
  assert.equal(log.length, countAtStop);
});

test("pending voiceschanged wait is cleared by stop and by a superseding request", async () => {
  const mock = mockSynthesis({ voices: [] });
  const log1 = [];
  speech.speakHindi("अच्छा", (r) => log1.push(r));
  assert.match(log1.at(-1).message, /Loading browser voices/);
  const firstFinish = [...mock.listeners][0];
  speech.stopSpeech();
  assert.equal(mock.listeners.size, 0, "stop must remove the pending listener");
  mock.state.voices = [{ lang: "hi-IN", name: "Lekha" }];
  firstFinish?.(); // stale timer/listener firing must not start playback
  assert.equal(mock.utterances.length, 0);

  // Superseding request: only the latest wait may speak, with its own text.
  mock.state.voices = [];
  const log2 = [];
  const log3 = [];
  speech.speakHindi("अच्छा", (r) => log2.push(r));
  const staleFinish = [...mock.listeners].at(-1);
  speech.speakHindi("मस्त", (r) => log3.push(r));
  mock.state.voices = [{ lang: "hi-IN", name: "Lekha" }];
  staleFinish?.();
  assert.equal(mock.utterances.length, 0, "superseded wait must not speak");
  mock.fireVoicesChanged();
  assert.equal(mock.utterances.length, 1);
  assert.equal(mock.utterances[0].text, "मस्त");
  speech.stopSpeech();
});

test("fallback: synthesis present but no Hindi voice → transliteration guidance, no throw", async () => {
  globalThis.window = {
    speechSynthesis: {
      getVoices: () => [{ lang: "en-US", name: "A" }],
      cancel: () => {},
      speak: () => { throw new Error("should not be called"); },
    },
    setTimeout: (fn) => setTimeout(fn, 0),
    clearTimeout: (id) => clearTimeout(id),
  };
  const result = await new Promise((resolve) => speech.speakHindi("अच्छा", resolve));
  assert.equal(result.ok, false);
  assert.match(result.message, /No Hindi/i);
  assert.match(result.message, /transliteration/i);
});
