# Kape Kultura

A React + TypeScript e-commerce frontend built for Mini Project 2 (AIM-FSDAI).

## Product

Kape Kultura is an online store for Filipino specialty coffee. It sells single-origin beans from local growing regions such as Benguet, Sagada, Batangas (kapeng barako), Mt. Apo and Mt. Kanlaon. This is a different domain from my capstone, **AlagaPH**, which is a public healthcare navigation assistant and not an e-commerce product.

## Tech Stack

- React + TypeScript (Vite, strict mode, no `any`)
- Zustand (cart state, saved to `localStorage` so the cart survives a page refresh)
- shadcn/ui (Radix UI + Tailwind CSS)
- React Router (page routing)

## Pages

- **Product Listing** (`/`): a responsive grid of all coffees, with search, a roast-level filter, a region filter, sorting, and a quick "Add" button on each card.
- **Product Detail** (`/product/:id`): the full description, tasting notes, origin and altitude details, brewing tips, a grind choice (each grind shows its own stock count), a quantity picker and an "Add to cart" button. Unknown product IDs show a "Coffee not found" message.
- **Cart** (`/cart`): every item in the cart with quantity controls and a remove button, a "clear cart" option, and an order summary with subtotal, shipping (free over ₱1,500) and total.

## Setup

Run these two commands in your project root:

```bash
npm install
npm run dev
```

Then open the local URL shown in the terminal (usually http://localhost:5173).

Other scripts:

```bash
npm run build    # type-check with tsc, then build for production
npm run preview  # preview the production build
```

## Screenshots

### Product Listing

![Product listing page](docs/screenshots/listing.png)

### Product Detail

![Product detail page](docs/screenshots/detail.png)

### Cart

![Cart page](docs/screenshots/cart.png)

### Empty Cart

![Empty cart page](docs/screenshots/cart-empty.png)

### Mobile

| Product Listing | Product Detail | Cart | Empty Cart |
| --- | --- | --- | --- |
| ![Mobile product listing](docs/screenshots/mobile-listing.png) | ![Mobile product detail](docs/screenshots/mobile-detail.png) | ![Mobile cart](docs/screenshots/mobile-cart.png) | ![Mobile empty cart](docs/screenshots/mobile-cart-empty.png) |

## Project Structure

```
src/
├── types/              # TypeScript interfaces: Product, CartItem, CartState, ...
├── data/products.ts    # Typed product catalogue
├── store/cartStore.ts  # Zustand cart store (add, remove, update quantity, clear)
├── pages/              # ProductListPage, ProductDetailPage, CartPage, NotFoundPage
├── components/         # Header, ProductCard, QuantitySelector, CoffeeBagArt, ...
│   └── ui/             # shadcn/ui components
├── hooks/              # useAddToCart (adds to cart and shows a toast)
└── lib/                # Formatting helpers (₱ prices, weights)
```

## Live Demo

**https://kape-kultura-shop.vercel.app/**
