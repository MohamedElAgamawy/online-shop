import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Icon, money } from "./shared/ui";
import { areaNear } from "./shared/areas";
import type { Place } from "./data";

export function Checkout({ total, onOrder }: { total: number; onOrder: (p: Place, note: string) => void }) {
  const box = useRef<HTMLDivElement>(null), map = useRef<L.Map>(null), pin = useRef<L.Marker>(null);
  const [place, setPlace] = useState<Place | null>(null), [say, setSay] = useState("Click the map to drop a pin.");
  const drop = (lat: number, lng: number) => {
    const a = areaNear(lat, lng);
    if (a.km > 25) { setSay("We only deliver in Greater Cairo. Choose a place closer to the city."); setPlace(null); pin.current?.remove(); return; }
    const icon = L.divIcon({ className: "pin", html: "", iconSize: [26, 26], iconAnchor: [13, 32] });
    pin.current?.remove(); pin.current = L.marker([lat, lng], { icon, keyboard: false }).addTo(map.current!);
    setPlace({ lat, lng, near: a.name }); setSay(`Delivering near ${a.name}.`);
  };
  useEffect(() => {
    const m = (map.current = L.map(box.current!, { center: [30.045, 31.245], zoom: 12 }));
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
    m.on("click", e => drop(e.latlng.lat, e.latlng.lng)); setTimeout(() => m.invalidateSize(), 60);
    return () => { m.remove(); };
  }, []);
  return (
    <form className="checkout" onSubmit={e => { e.preventDefault(); if (!place) return setSay("Choose the delivery place on the map first."); onOrder(place, String(new FormData(e.currentTarget).get("note")).trim()); }}>
      <div className="map" ref={box} role="application" aria-label="Map of Cairo" />
      <div className="under"><p role="status"><Icon name="pin" />{say}</p>
        <button type="button" className="link" onClick={() => { setSay("Finding you…"); navigator.geolocation.getCurrentPosition(p => { map.current?.setView([p.coords.latitude, p.coords.longitude], 15); drop(p.coords.latitude, p.coords.longitude); }, () => setSay("We couldn’t get your location. Click the map instead.")); }}>Use my location</button></div>
      <label>Street, building and floor<input name="note" autoComplete="off" placeholder="12 Road 9, second floor" maxLength={120} /></label>
      <button className="main">Place order, {money(total)}</button><p className="hint">This is a demo, so no payment is taken and nothing is delivered.</p>
    </form>
  );
}
