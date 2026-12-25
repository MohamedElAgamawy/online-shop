import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AllProjects, Icon, Sheet, money, useStored } from "./shared/ui";
import { CATEGORIES, DELIVERY, PRODUCTS, find, goods, left, search, type Cart, type Category, type Order, type Product } from "./data";
import { Checkout } from "./Checkout";
import { ProductCode, Scanner } from "./Codes";
import { useVoice } from "./voice";
import { morph } from "./shared/morph";

const Card = ({ p, stock, active, onOpen, onAdd }: { p: Product; stock: number; active: boolean; onOpen: () => void; onAdd: () => void }) => (
  <article className="card">
    <button type="button" className="photo" onClick={onOpen} aria-label={`See ${p.name}`}><img style={{ viewTransitionName: active ? "photo" : undefined }} src={`./img/${p.id}.webp`} width="450" height="450" alt="" loading="lazy" /></button>
    <h3>{p.name}</h3><p className="price">{money(p.price)}</p>
    <button type="button" className="add" disabled={!stock} onClick={onAdd} aria-label={`Add ${p.name} to the bag`}>{stock ? <Icon name="plus" /> : "Sold out"}</button>
  </article>
);

export function App() {
  const [cart, setCart] = useStored<Cart>("raff-cart", {});
  const [orders, setOrders] = useStored<Order[]>("raff-orders", []);
  const [text, setText] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");
  const [open, setOpen] = useState<Product | null>(() => find(location.hash.slice(1)) ?? null);
  const [last, setLast] = useState("");
  const [sheet, setSheet] = useState<"bag" | "scan" | "orders" | "checkout" | null>(null);
  const [say, setSay] = useState("");
  const voice = useVoice(t => { setText(t); setCategory("All"); });
  const found = useMemo(() => search(text), [text]);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  useEffect(() => { const go = () => setOpen(find(location.hash.slice(1)) ?? null); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
  const toast = useRef<HTMLParagraphElement>(null);
  // A popover sits above open dialogs, so the message is never hidden behind the bag.
  useEffect(() => { const el = toast.current!; if (!say) return; el.showPopover(); const t = setTimeout(() => setSay(""), 3200); return () => { clearTimeout(t); el.hidePopover(); }; }, [say, sheet, open]);

  // The photo on the shelf grows into the photo on the product page, and back.
  const show = (p: Product | null) => { history.replaceState(null, "", p ? `#${p.id}` : location.pathname); if (p) flushSync(() => setLast(p.id)); morph(() => setOpen(p)); };
  const change = (id: string, by: number) => {
    const have = cart[id] ?? 0, stock = left(id, orders), next = Math.min(have + by, stock);
    if (by > 0 && next === have) return setSay(`Only ${stock} left. They’re all in your bag.`);
    const { [id]: _, ...rest } = cart;
    setCart(next > 0 ? { ...cart, [id]: next } : rest);
    setSay(by > 0 ? `${find(id)!.name} added to your bag` : next > 0 ? "Bag updated" : `${find(id)!.name} removed`);
  };
  const cards = (list: Product[]) => list.map(p => <Card key={p.id} p={p} active={!open && last === p.id} stock={left(p.id, orders)} onOpen={() => show(p)} onAdd={() => change(p.id, 1)} />);

  return (
    <>
      <header className="bar"><AllProjects /><a className="brand" href="./" aria-label="Raff, home">raff</a>
        <nav><button type="button" className="text" aria-label="Orders" onClick={() => setSheet("orders")}><Icon name="list" /><span>Orders</span></button>
          <button type="button" className="bagbtn" onClick={() => setSheet("bag")} aria-label={`Bag, ${count} items`}><Icon name="bag" /><b>{count}</b></button></nav></header>
      <main>
        <section className="ask"><h1>What are you after?</h1>
          <form role="search" onSubmit={e => e.preventDefault()}>
            <Icon name="search" /><input type="search" aria-label="Search the shop" placeholder="Try “leather” or “camera”" value={text} onChange={e => setText(e.target.value)} />
            <button type="button" className={`icon ${voice.on ? "live" : ""}`} aria-label="Search by voice" aria-pressed={voice.on} onClick={voice.start}><Icon name="mic" /></button>
            <button type="button" className="icon" aria-label="Scan a QR code" onClick={() => setSheet("scan")}><Icon name="scan" /></button>
          </form><p className="hint" role="status">{voice.on ? "Listening. Say the name of a product." : voice.problem}</p></section>
        {text.trim() ? (
          <section className="results"><h2>{found.length ? `${found.length} ${found.length === 1 ? "result" : "results"} for “${text.trim()}”` : `Nothing matches “${text.trim()}”`}</h2>
            {found.length ? <div className="grid">{cards(found)}</div> : <p>Try a shorter word, or <button type="button" className="link" onClick={() => setText("")}>see everything</button>.</p>}</section>
        ) : (
          <>
            <div className="chips" role="group" aria-label="Categories">{(["All", ...CATEGORIES] as const).map(c => <button type="button" key={c} aria-pressed={category === c} onClick={() => morph(() => setCategory(c))}>{c}</button>)}</div>
            {category === "All" ? CATEGORIES.map(c => <section className="shelf" key={c}><h2>{c}</h2><div className="row" tabIndex={0} role="group" aria-label={`${c}, scroll for more`}>{cards(PRODUCTS.filter(p => p.category === c))}</div></section>)
              : <section className="results"><div className="grid">{cards(PRODUCTS.filter(p => p.category === category))}</div></section>}
          </>
        )}
      </main>
      <footer>Raff is a demo. Nothing is sold, and your bag and orders stay in this browser. Photos: StockSnap (CC0).</footer>

      {open && <Sheet title={open.name} onClose={() => show(null)} className="product"><div className="split"><img style={{ viewTransitionName: "photo" }} src={`./img/${open.id}.webp`} width="600" height="600" alt={open.name} />
        <div><p className="big">{money(open.price)}</p><p>{open.about}</p><p className="stock">{left(open.id, orders) ? `${left(open.id, orders)} in stock` : "Sold out"}</p>
          <button type="button" className="main" disabled={!left(open.id, orders)} onClick={() => change(open.id, 1)}>Add to bag</button><ProductCode product={open} /></div></div></Sheet>}
      {sheet === "scan" && <Sheet title="Scan a product" onClose={() => setSheet(null)}><Scanner onFound={p => { setSheet(null); show(p); }} /></Sheet>}
      {sheet === "bag" && <Sheet title="Your bag" onClose={() => setSheet(null)} className="side">
        {count ? <><ul className="lines">{Object.entries(cart).map(([id, n]) => { const p = find(id)!; return <li key={id}><img src={`./img/${id}.webp`} width="84" height="84" alt="" /><div><b>{p.name}</b><span>{money(p.price * n)}</span>
          <div className="count"><button type="button" className="icon" aria-label={`One less ${p.name}`} onClick={() => change(id, -1)}><Icon name={n === 1 ? "bin" : "minus"} /></button><output>{n}</output><button type="button" className="icon" aria-label={`One more ${p.name}`} onClick={() => change(id, 1)}><Icon name="plus" /></button></div></div></li>; })}</ul>
          <dl className="sum"><div><dt>Products</dt><dd>{money(goods(cart))}</dd></div><div><dt>Delivery</dt><dd>{money(DELIVERY)}</dd></div><div className="total"><dt>Total</dt><dd>{money(goods(cart) + DELIVERY)}</dd></div></dl>
          <button type="button" className="main" onClick={() => setSheet("checkout")}>Choose where to deliver</button></>
          : <p className="none">Your bag is empty. Add something from the shelves and it’ll wait for you here.</p>}</Sheet>}
      {sheet === "checkout" && <Sheet title="Where should it go?" onClose={() => setSheet(null)} className="wide"><Checkout total={goods(cart) + DELIVERY} onOrder={(place, note) => {
        const lines = Object.entries(cart).map(([id, n]) => ({ id, count: Math.min(n, left(id, orders)), price: find(id)!.price })).filter(l => l.count > 0);
        setOrders([{ id: 1001 + orders.length, date: new Date().toISOString(), lines, total: lines.reduce((s, l) => s + l.price * l.count, DELIVERY), place, note }, ...orders]); setCart({}); setSheet("orders"); setSay("Order placed"); }} /></Sheet>}
      {sheet === "orders" && <Sheet title="Your orders" onClose={() => setSheet(null)} className="side">{orders.length ? <ol className="orders">{orders.map(o => <li key={o.id}><b>Order {o.id}</b><span>{new Date(o.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span><p>{o.lines.map(l => `${l.count} × ${find(l.id)!.name}`).join(", ")}</p><p>To {o.place.near}{o.note && `, ${o.note}`}</p><strong>{money(o.total)}</strong></li>)}</ol> : <p className="none">No orders yet. Your first one will show up here.</p>}</Sheet>}
      <p ref={toast} popover="manual" className="toast" role="status">{say}</p>
    </>
  );
}
