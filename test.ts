// Run with: node test.ts
import assert from "node:assert/strict"; import { CATEGORIES, PRODUCTS, find, fromCode, goods, left, search, type Order } from "./src/data.ts";
assert.equal(new Set(PRODUCTS.map(p => p.id)).size, PRODUCTS.length); for (const p of PRODUCTS) { assert(p.price > 0 && p.stock > 0 && CATEGORIES.includes(p.category), p.id); assert.equal(find(p.id), p); assert(search(p.name).some(x => x.id === p.id), `search finds ${p.name}`); }
assert(search("leather").some(p => p.id === "backpack")); assert(search("LEATHER  backpack").some(p => p.id === "backpack")); assert.equal(search("zzzz").length, 0);
assert.equal(goods({ camera: 2, tshirt: 3 }), 2 * 14900 + 3 * 350); assert.equal(goods({}), 0); assert.equal(goods({ gone: 5 }), 0);
const order = (id: string, count: number): Order => ({ id: 1, date: "", lines: [{ id, count, price: 1 }], total: 0, place: { lat: 30, lng: 31, near: "" }, note: "" });
assert.equal(left("camera", []), 4); assert.equal(left("camera", [order("camera", 3), order("tshirt", 2)]), 1); assert.equal(left("camera", [order("camera", 4)]), 0); assert.equal(left("gone", []), 0);
for (const bad of ["", "hello", "https://example.com/", "{}"]) assert(!fromCode(bad), bad);
console.log(`Shop rules: all checks passed (${PRODUCTS.length} products)`);
