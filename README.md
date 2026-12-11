# Tez Patti

A demo online shop for a fictional loose-leaf tea brand. Plain HTML, CSS and JavaScript in one file, no build step and no libraries.

Nothing is shipped or charged. The brand, products and prices are made up, and the checkout has no card fields.

## What it does

- Hero where you pick a tea and the tin on the right changes colour and label.
- A shelf of 12 products: 8 teas and 4 pieces of gear.
- Filter by type, search, a maximum price slider and sorting.
- Quick view with tin sizes (100 g, 250 g, 500 g) and quantity.
- Cart drawer with a promo code (`CHAI10` gives 10% off) and a free-delivery progress bar (free over Rs 3,000, otherwise Rs 250).
- Checkout form with inline validation (name, Pakistani mobile number, city, address) and a demo confirmation with an order code.
- The cart is kept in `localStorage`, so it survives a reload.

## How to run it

Open `index.html` in a browser. To serve it locally: `python3 -m http.server`.

## How the code is organised

Everything lives in `index.html`, in this order:

1. **CSS variables** at the top hold the palette (pistachio page, milk white, plum ink, saffron button).
2. **Catalogue**: the `P` array holds every product. Tea prices are for 250 g. `SIZES` holds the multipliers for 100 g and 500 g, and `priceOf()` turns a base price and a size into a price.
3. **Product art**: `tin()` and `gear()` return SVG strings. Colours come from each product, so there are no image files.
4. **Cart state**: `cart` is a list of `{ id, size, qty }`. `totals()` works out the subtotal, promo, delivery and total in one place, and every screen reads from it.
5. **Hero, shelf, quick view, drawer, checkout**: each is a small render function that rebuilds its own HTML from the state.

## Questions to be ready for

- *Why is the price calculated in one function?* So the shelf, the quick view, the cart and the checkout can never disagree.
- *How does the free-delivery bar work?* It compares the total after the promo with 3,000. A promo can push an order back under the line, and the bar shows that.
- *Where would a real backend go?* Replace `P` with a fetch from a products API, and send `cart` plus the form values to an orders endpoint in the checkout submit handler.
