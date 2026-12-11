# Tez Patti

A multi-page online tea shop built with plain HTML, CSS and JavaScript. There is no build step, no framework and no backend. Open `index.html` through any static web server (for example `python3 -m http.server`) and it works.

The brand, products and prices are made up. It is a portfolio project, so no orders are taken and nothing is charged. Orders placed at checkout are only saved in your own browser so that the tracking page has something to show.

## Pages

| Page | What it does |
|---|---|
| `index.html` | Home: hero, shop by type, best sellers, a two-question "find your tea" picker, brewing basics, estates and a newsletter form |
| `shop.html` | Product listing with search, type filters, price slider, caffeine-free filter and sorting. Filters are kept in the URL, so a filtered view can be shared |
| `product.html?id=...` | Product page: photo gallery, size and quantity, tasting notes, brew details and related products |
| `guide.html` | Brew guide with a leaf and water calculator and a working steeping timer |
| `estates.html` | The four regions behind the teas, with a harvest calendar |
| `cart.html` | Bag with quantity controls, a free-delivery progress bar and a promo code (`CHAI10`) |
| `checkout.html` | Delivery details with inline validation, cash or card on delivery, and an order confirmation |
| `track.html` | Order tracking. Use order code `TP-10001` for an example, or track an order you placed |
| `contact.html` | Contact form with validation, opening hours and delivery questions |

## How it is organised

```
assets/css/site.css     shared design: colours, type, buttons, forms, cards, drawer
assets/css/pages.css    styles that belong to one page
assets/js/data.js       products, categories, estates and brewing data
assets/js/photos.js     list of photos (Pexels id and alt text for each)
assets/js/site.js       header, footer, bag, bag drawer, toast and helpers used by every page
assets/img/             photographs
tools/                  fetch_photos.py, make_credits.py
```

- Each page is its own HTML file with a small script at the bottom. The header and footer are written once in `site.js` so they stay in step.
- The bag is stored in `localStorage` under `tp-bag-v2`, so it carries across pages. Every total is worked out in one function, `TP.totals()`, so the drawer, the bag page and checkout cannot disagree.
- A single function, `TP.priceOf()`, prices every item at any size.
- Photos are listed once in `photos.js`. `tools/fetch_photos.py` downloads them into `assets/img/`, and `tools/make_credits.py` writes `CREDITS.md` from the same list.

## Design notes

- Colour: forest green and white, with brass for actions. Headings are Jost and text is Nunito Sans.
- Photos lead each section. If a photo file is missing, the tinted box behind it stays so the layout never collapses.
- Forms validate on submit, put the message next to the field, move focus to the first problem and clear the message as you type.
- Keyboard and screen reader basics are covered: a skip link, visible focus, labelled controls, live regions for the bag count, toast and timer.

## Questions to be ready for

- *Why no framework?* The pages are mostly content, and a framework would add a build step for little gain. The few interactive parts are small enough to read in one sitting.
- *How would this go live?* Replace `data.js` with a products API, send the checkout form to an orders endpoint, and keep the rest as it is.
- *Why is the order tracking time-based?* There is no backend, so the status moves forward each minute purely to show how the page would look.
