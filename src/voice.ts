import { useRef, useState } from "react";
type Heard = { results: { 0: { transcript: string } }[] };
type Listener = { lang: string; start(): void; stop(): void; onresult: (e: Heard) => void; onerror: (e: { error: string }) => void; onend: () => void };
const WHY: Record<string, string> = { "not-allowed": "The microphone is blocked. Allow it in the browser’s address bar, then try again.", "no-speech": "I didn’t hear anything. Try again a little closer.", network: "Voice search needs an internet connection." };

/** Voice search with the browser's own speech recognition. */
export function useVoice(onText: (text: string) => void) {
  const [on, setOn] = useState(false), [problem, setProblem] = useState(""), ref = useRef<Listener | null>(null);
  const start = () => {
    if (on) return ref.current?.stop();
    const w = window as unknown as Record<string, new () => Listener>, Speech = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Speech) return setProblem("This browser can’t listen. Voice search works in Chrome, Edge and Safari.");
    const l = (ref.current = new Speech()); l.lang = "en-US"; setProblem("");
    l.onresult = e => onText(e.results[0][0].transcript.replace(/[.?!]$/, ""));
    l.onerror = e => setProblem(WHY[e.error] ?? "Voice search stopped. Try again.");
    l.onend = () => setOn(false); l.start(); setOn(true);
  };
  return { on, problem, start };
}
