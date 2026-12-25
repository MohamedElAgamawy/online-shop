export type Category = "Electronics" | "Clothes" | "Books";
export type Product = { id: string; name: string; category: Category; price: number; stock: number; about: string };
const p = (id: string, name: string, category: Category, price: number, stock: number, about: string): Product => ({ id, name, category, price, stock, about });
export const PRODUCTS: Product[] = [
  p("headphones", "Studio headphones", "Electronics", 2450, 12, "Closed back, soft pads and a two-metre cable you can unplug."),
  p("camera", "Compact camera", "Electronics", 14900, 4, "Fits a coat pocket. 24 megapixels, with a fast 23 mm lens."),
  p("laptop", "14-inch laptop", "Electronics", 31500, 6, "16 GB of memory, a 512 GB drive and about ten hours of battery."),
  p("phone", "Everyday phone", "Electronics", 9900, 20, "A bright 6.1-inch screen, 128 GB and two SIM cards."),
  p("watch", "Field watch", "Electronics", 3200, 9, "Easy to read outdoors, on a strap that takes a beating."),
  p("sneakers", "Canvas sneakers", "Clothes", 1150, 24, "Off-white canvas with a rubber sole. True to size."),
  p("jacket", "Puffer jacket", "Clothes", 2300, 8, "Light, warm and small enough to pack into its own pocket."),
  p("jeans", "Straight jeans", "Clothes", 980, 18, "Mid blue and mid rise, in denim that softens as you wear it."),
  p("tshirt", "Plain white T-shirt", "Clothes", 350, 40, "Heavy cotton that keeps its shape after washing."),
  p("backpack", "Leather backpack", "Clothes", 2700, 5, "Room for a 14-inch laptop, with a buckle that won’t snag."),
  p("classics", "Shelf of classics", "Books", 1400, 3, "Nine cloth-bound novels, sold together."),
  p("evening", "Stories for the evening", "Books", 260, 15, "Twelve short stories, each about one cup of coffee long."),
  p("garden", "A garden in Cairo", "Books", 320, 11, "What grows on a balcony here, month by month."),
  p("library", "Old library set", "Books", 1850, 2, "Eight second-hand hardbacks with worn, handsome spines."),
  p("weekend", "The weekend reader", "Books", 240, 16, "Essays to read slowly, outdoors if you can."),
];
export const CATEGORIES: Category[] = ["Electronics", "Clothes", "Books"];
export const find = (id: string) => PRODUCTS.find(x => x.id === id);

/** Finds products by any word in the name, category or description. The best matches come first. */
export function search(text: string): Product[] {
  const words = text.toLowerCase().normalize("NFKD").match(/[a-z0-9]+/g) ?? [];
  if (!words.length) return [];
  const score = (x: Product) => {
    let total = 0;
    for (const w of words.map(w => (w.length > 3 ? w.replace(/s$/, "") : w))) {
      const s = x.name.toLowerCase().includes(w) ? 3 : x.category.toLowerCase().includes(w) ? 2 : x.about.toLowerCase().includes(w) ? 1 : 0;
      if (!s) return 0;
      total += s;
    }
    return total;
  };
  return PRODUCTS.map(x => [score(x), x] as const).filter(([s]) => s).sort((a, b) => b[0] - a[0]).map(([, x]) => x);
}
export type Cart = Record<string, number>;
export type Order = { id: number; date: string; lines: { id: string; count: number; price: number }[]; total: number; place: Place; note: string };
export type Place = { lat: number; lng: number; near: string };
export const DELIVERY = 60;
export const goods = (cart: Cart) => Object.entries(cart).reduce((sum, [id, n]) => sum + (find(id)?.price ?? 0) * n, 0);
/** What's left after earlier orders. */
export const left = (id: string, orders: Order[]) => (find(id)?.stock ?? 0) - orders.flatMap(o => o.lines).filter(l => l.id === id).reduce((n, l) => n + l.count, 0);

/** A scanned code is a link to a product (…#camera). The original app stored the product's name, so names work too. */
export function fromCode(text: string) {
  const id = text.split("#").pop()!.trim().toLowerCase();
  return find(id) ?? PRODUCTS.find(x => x.name.toLowerCase() === text.trim().toLowerCase());
}
