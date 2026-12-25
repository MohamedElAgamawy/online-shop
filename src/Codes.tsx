import { QR } from "./shared/Code";
import { Scanner as Camera } from "./shared/Scanner";
import { fromCode, type Product } from "./data";

/** The product's QR code. A phone camera opens the product page from it. */
export const ProductCode = ({ product }: { product: Product }) => <figure className="code"><QR text={`${location.origin}${location.pathname}#${product.id}`} label={`QR code for ${product.name}`} /><figcaption>Scan this with your phone to open it there.</figcaption></figure>;
export const Scanner = ({ onFound }: { onFound: (p: Product) => void }) => <Camera point="Point the camera at a product’s QR code." onText={t => { const p = fromCode(t); if (p) onFound(p); return p ? "" : "That code isn’t one of our products."; }} />;
