import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
export function readImage(source: CanvasImageSource, w: number, h: number) {
  const k = Math.min(1, 900 / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(source, 0, 0, c.width, c.height); return jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data ?? null;
}
/** Reads QR codes with the camera, or from a picture. onText returns what to say when the code isn't one of ours. */
export function Scanner({ point, onText }: { point: string; onText: (text: string) => string }) {
  const video = useRef<HTMLVideoElement>(null), [say, setSay] = useState("Starting the camera…"), [live, setLive] = useState(false), take = useRef(onText); take.current = onText;
  useEffect(() => {
    let stream: MediaStream | undefined, timer = 0, gone = false;
    (navigator.mediaDevices?.getUserMedia({ video: { facingMode: "environment" } }) ?? Promise.reject()).then(async s => {
      stream = s; if (gone) return s.getTracks().forEach(t => t.stop()); const v = video.current!; v.srcObject = s; await v.play(); setLive(true); setSay(point);
      timer = window.setInterval(() => { const t = v.videoWidth ? readImage(v, v.videoWidth, v.videoHeight) : null; if (t) setSay(take.current(t)); }, 250);
    }).catch(() => { if (!gone) setSay("There’s no camera to use here. You can choose a picture of a code instead."); });
    return () => { gone = true; clearInterval(timer); stream?.getTracks().forEach(t => t.stop()); };
  }, []);
  return <div className="scanner"><video ref={video} muted playsInline hidden={!live} /><p role="status">{say}</p>
    <label className="main file">Choose a picture<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; if (!f) return; try { const b = await createImageBitmap(f), t = readImage(b, b.width, b.height); setSay(t ? take.current(t) : "No QR code found in that picture. Try one where the code is sharp and fully visible."); } catch { setSay("That file isn’t a picture we can open."); } e.target.value = ""; }} /></label></div>;
}
