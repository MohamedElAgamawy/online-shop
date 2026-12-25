# Online shop

An online shop that runs in your browser. Search by typing, by voice or by scanning a product’s QR code, then choose where to deliver on a map.

**[Try it](https://mohamedelagamawy.github.io/demos/shop/)**

[![Online shop](https://mohamedelagamawy.github.io/img/shop.webp)](https://mohamedelagamawy.github.io/demos/shop/)

## What it does

- **Voice search**, in browsers that support speech recognition
- **QR codes**: every product has one, and the shop reads them with the camera or from a picture
- **Delivery map** of Cairo that names the area you point at
- **Stock limits** that count earlier orders
- **Works offline** after the first visit, and can be installed like an app

Built with React, TypeScript, Vite, Leaflet, jsQR.

## Run it on your computer

You need Node.js 24 or newer.

```
npm install
npm run dev
```

`npm test` checks the rules, and `npm run build` makes the files for a web server.

## How it works

`src/data.ts` holds the products and rules, `src/voice.ts` the voice search, and `src/shared/Scanner.tsx` the QR reader. The bag and orders stay in your browser. No payment is taken and nothing is delivered.

## Where it comes from

My first version was an Android app in Java with an SQLite database, which I wrote alone in my fourth year at Ain Shams University. This is a new version for the web and shares no code with it.

I made this version in 2026 with AI assistance. It uses sample data and isn’t client work.

## Credits

Photos: StockSnap (CC0). Map: OpenStreetMap contributors.
