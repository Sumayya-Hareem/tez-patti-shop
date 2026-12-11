/* Shared code for every page: header, footer, bag, bag drawer, toast and helpers. */
(function () {
  "use strict";
  var TP = (window.TP = {});
  var SIZES = { "100": { label: "100 g", f: 0.45 }, "250": { label: "250 g", f: 1 }, "500": { label: "500 g", f: 1.8 } };
  var FREE_FROM = 3000, DELIVERY = 250;
  TP.SIZES = SIZES; TP.FREE_FROM = FREE_FROM; TP.DELIVERY = DELIVERY;

  /* ---------- helpers ---------- */
  TP.$ = function (s, r) { return (r || document).querySelector(s); };
  TP.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  TP.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  TP.normPhone = function (v) { v = String(v).replace(/[\s\-()]/g, ""); var m = v.match(/^(?:\+92|0092|92|0)?(3\d{9})$/); return m ? "0" + m[1] : null; };
  TP.fmt = function (n) { return "Rs " + Math.round(n).toLocaleString("en-US"); };
  TP.byId = function (id) { return window.PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  TP.cat = function (id) { return window.CATS.filter(function (c) { return c.id === id; })[0]; };
  TP.priceOf = function (p, size) { return p.gear ? p.price : Math.round((p.price * SIZES[size || "250"].f) / 10) * 10; };
  TP.img = function (key, cls) {
    var ph = (window.PHOTOS || {})[key] || { alt: "" };
    return '<img src="assets/img/' + key + '.jpg" alt="' + TP.esc(ph.alt) + '" loading="lazy"' + (cls ? ' class="' + cls + '"' : "") + ">";
  };
  /* If a photo file is missing the image hides and the tinted box behind it stays. */
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG") { t.parentElement.classList.add("noimg"); }
  }, true);
  function sweepImgs() {
    TP.$$("img").forEach(function (i) { if (i.complete && i.naturalWidth === 0) i.parentElement.classList.add("noimg"); });
  }
  window.addEventListener("load", sweepImgs);

  /* ---------- bag (localStorage) ---------- */
  var KEY = "tp-bag-v2", PKEY = "tp-promo";
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function write(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("bag:change"));
  }
  TP.bag = {
    items: read,
    add: function (id, size, qty) {
      var p = TP.byId(id); if (!p) return;
      size = p.gear ? "1" : size || "250";
      var c = read(), hit = c.filter(function (l) { return l.id === id && l.size === size; })[0];
      if (hit) hit.qty = Math.min(20, hit.qty + (qty || 1)); else c.push({ id: id, size: size, qty: qty || 1 });
      write(c);
    },
    setQty: function (id, size, qty) {
      var c = read().map(function (l) { if (l.id === id && l.size === size) l.qty = qty; return l; }).filter(function (l) { return l.qty > 0; });
      write(c);
    },
    remove: function (id, size) { write(read().filter(function (l) { return !(l.id === id && l.size === size); })); },
    clear: function () { write([]); }
  };
  TP.promo = {
    get: function () { try { return localStorage.getItem(PKEY) || ""; } catch (e) { return ""; } },
    set: function (v) { try { v ? localStorage.setItem(PKEY, v) : localStorage.removeItem(PKEY); } catch (e) {} document.dispatchEvent(new CustomEvent("bag:change")); },
    valid: function (v) { return String(v).trim().toUpperCase() === "CHAI10"; }
  };
  TP.lines = function () {
    return read().map(function (l) {
      var p = TP.byId(l.id); if (!p) return null;
      var unit = TP.priceOf(p, l.size);
      return { p: p, id: l.id, size: l.size, qty: l.qty, unit: unit, total: unit * l.qty };
    }).filter(Boolean);
  };
  TP.totals = function () {
    var ls = TP.lines(), sub = ls.reduce(function (s, l) { return s + l.total; }, 0);
    var disc = TP.promo.get() === "CHAI10" ? Math.round(sub * 0.1) : 0;
    var after = sub - disc;
    var ship = ls.length === 0 ? 0 : after >= FREE_FROM ? 0 : DELIVERY;
    return { lines: ls, count: ls.reduce(function (s, l) { return s + l.qty; }, 0), sub: sub, disc: disc, ship: ship, total: after + ship, toFree: Math.max(0, FREE_FROM - after) };
  };
  TP.sizeLabel = function (l) { return l.p.gear ? "" : SIZES[l.size].label; };
  TP.freeBar = function (t) {
    if (!t.lines.length) return "";
    var pct = Math.min(100, Math.round(((t.sub - t.disc) / FREE_FROM) * 100));
    var msg = t.toFree > 0 ? "Add " + TP.fmt(t.toFree) + " more for free delivery" : "You have free delivery";
    return '<div class="free-bar"><span>' + msg + '</span><div class="track"><div class="fill" style="width:' + pct + '%"></div></div></div>';
  };

  /* ---------- product card ---------- */
  TP.card = function (p) {
    var ct = TP.cat(p.type);
    var from = p.gear ? TP.fmt(p.price) : "<small>From</small> " + TP.fmt(TP.priceOf(p, "100"));
    var badge = p.badge ? '<span class="badge' + (p.badge === "Limited" ? " limited" : "") + '">' + p.badge + "</span>" : "";
    return '<article class="pcard"><a class="pimg" href="product.html?id=' + p.id + '" tabindex="-1" aria-hidden="true">' + TP.img(p.photo) + badge + "</a>" +
      '<div class="pbody"><p class="ptype">' + TP.esc(ct.name) + " &middot; " + TP.esc(p.origin) + "</p>" +
      '<h3><a href="product.html?id=' + p.id + '">' + TP.esc(p.name) + "</a></h3>" +
      '<p class="pnotes">' + p.notes.map(TP.esc).join(", ") + "</p>" +
      '<div class="prow"><span class="price">' + from + '</span><button type="button" class="add" data-add="' + p.id + '" aria-label="Add ' + TP.esc(p.name) + ' to bag">' + (p.gear ? "Add" : "Add 250 g") + "</button></div></div></article>";
  };

  /* ---------- toast ---------- */
  var toastEl, toastT;
  TP.toast = function (html) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.innerHTML = html; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 3600);
  };

  /* ---------- header and footer ---------- */
  var page = document.body.getAttribute("data-page") || "";
  var NAV = [["shop.html", "Shop", "shop"], ["guide.html", "Brew guide", "guide"], ["estates.html", "Our estates", "estates"], ["contact.html", "Contact", "contact"]];
  var LEAF = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 27C5 14 12 5 27 4c0 14-7 22-18 22" fill="#8fb36a"/><path d="M5 27c5-8 10-13 17-17" stroke="#12301f" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
  var hd = TP.$("#site-header");
  if (hd) {
    hd.innerHTML =
      '<a class="skip" href="#main">Skip to content</a>' +
      '<div class="announce">Free delivery across Pakistan on orders over Rs 3,000. <a href="shop.html">Shop the new arrivals</a></div>' +
      '<header class="hdr"><div class="wrap"><a class="logo" href="index.html" aria-label="Tez Patti home">' + LEAF + "Tez Patti</a>" +
      '<nav class="nav" aria-label="Main">' + NAV.map(function (n) { return '<a href="' + n[0] + '"' + (page === n[2] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") + "</nav>" +
      '<div class="hdr-tools">' +
      '<a class="icon-btn" href="shop.html?focus=search" aria-label="Search teas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg></a>' +
      '<button class="icon-btn" type="button" id="bag-btn" aria-label="Open bag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="count" id="bag-count" hidden>0</span></button>' +
      '<button class="icon-btn menu-btn" type="button" id="menu-btn" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      "</div></div></header>";
  }
  var ft = TP.$("#site-footer");
  if (ft) {
    ft.innerHTML =
      '<footer class="ftr"><div class="wrap"><div><a class="logo" href="index.html">' + LEAF + 'Tez Patti</a><p class="about">Loose-leaf tea from small gardens in India and China, blended and packed in Lahore.</p></div>' +
      '<div><h4>Shop</h4><ul>' + window.CATS.map(function (c) { return '<li><a href="shop.html?type=' + c.id + '">' + c.name + "</a></li>"; }).join("") + "</ul></div>" +
      '<div><h4>Learn</h4><ul><li><a href="guide.html">Brew guide</a></li><li><a href="estates.html">Our estates</a></li><li><a href="index.html#find">Find your tea</a></li></ul></div>' +
      '<div><h4>Help</h4><ul><li><a href="track.html">Track an order</a></li><li><a href="contact.html">Contact us</a></li><li><a href="contact.html#faq">Delivery and returns</a></li></ul></div></div>' +
      '<div class="fine"><div class="wrap"><span>Tez Patti is a portfolio project by Sumayya Hareem. It is not a real shop and no orders are taken.</span>' +
      '<span>Photography from <a href="https://www.pexels.com" target="_blank" rel="noopener">Pexels</a>, used under the Pexels licence.</span></div></div></footer>';
  }
  var menuBtn = TP.$("#menu-btn");
  if (menuBtn) menuBtn.addEventListener("click", function () {
    var o = document.body.classList.toggle("nav-open"); menuBtn.setAttribute("aria-expanded", String(o));
  });

  /* ---------- bag drawer ---------- */
  var dr = document.createElement("dialog");
  dr.className = "drawer"; dr.id = "drawer"; dr.setAttribute("aria-label", "Your bag");
  document.body.appendChild(dr);
  function lineHtml(l, compact) {
    return '<div class="line" data-id="' + l.id + '" data-size="' + l.size + '"><a class="thumb" href="product.html?id=' + l.id + '">' + TP.img(l.p.photo) + "</a>" +
      '<div><h4><a href="product.html?id=' + l.id + '" style="text-decoration:none">' + TP.esc(l.p.name) + "</a></h4>" +
      '<p class="meta">' + (TP.sizeLabel(l) ? TP.sizeLabel(l) + " &middot; " : "") + TP.fmt(l.unit) + " each</p>" +
      '<div class="ops"><div class="stepper" role="group" aria-label="Quantity for ' + TP.esc(l.p.name) + '"><button type="button" data-q="-1" aria-label="Fewer">&minus;</button><output>' + l.qty + '</output><button type="button" data-q="1" aria-label="More">+</button></div>' +
      '<button type="button" class="rm" data-rm>Remove</button></div></div><strong class="price">' + TP.fmt(l.total) + "</strong></div>";
  }
  TP.lineHtml = lineHtml;
  function renderDrawer() {
    var t = TP.totals();
    var head = '<div class="dr-head"><h2 style="font-size:1.4rem">Your bag (' + t.count + ')</h2><button class="icon-btn" type="button" data-close aria-label="Close bag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    if (!t.lines.length) {
      dr.innerHTML = head + '<div class="dr-body"><div class="empty"><h2 style="font-size:1.5rem">Your bag is empty</h2><p>Add a tea and it will show up here.</p><a class="btn" href="shop.html">Shop all teas</a></div></div>';
      return;
    }
    dr.innerHTML = head + '<div class="dr-body">' + t.lines.map(function (l) { return lineHtml(l); }).join("") + "</div>" +
      '<div class="dr-foot">' + TP.freeBar(t) +
      '<div class="sum-row"><span>Subtotal</span><span>' + TP.fmt(t.sub) + "</span></div>" +
      (t.disc ? '<div class="sum-row"><span>Promo CHAI10</span><span>&minus;' + TP.fmt(t.disc) + "</span></div>" : "") +
      '<a class="btn brass block" href="checkout.html">Checkout</a><a class="btn ghost block" href="cart.html">View full bag</a></div>';
  }
  dr.addEventListener("click", function (e) {
    if (e.target === dr || e.target.closest("[data-close]")) { dr.close(); return; }
    var row = e.target.closest(".line"); if (!row) return;
    var id = row.dataset.id, size = row.dataset.size;
    var q = e.target.closest("[data-q]");
    if (q) { var cur = TP.bag.items().filter(function (l) { return l.id === id && l.size === size; })[0]; TP.bag.setQty(id, size, Math.min(20, (cur ? cur.qty : 1) + Number(q.dataset.q))); }
    if (e.target.closest("[data-rm]")) TP.bag.remove(id, size);
  });
  TP.openBag = function () { renderDrawer(); if (!dr.open) dr.showModal(); };
  var bagBtn = TP.$("#bag-btn");
  if (bagBtn) bagBtn.addEventListener("click", function () { if (page === "cart" || page === "checkout") { location.href = "cart.html"; } else TP.openBag(); });

  function refreshCount() {
    var t = TP.totals(), c = TP.$("#bag-count");
    if (c) { c.textContent = t.count; c.hidden = t.count === 0; }
    if (dr.open) renderDrawer();
  }
  document.addEventListener("bag:change", refreshCount);
  window.addEventListener("storage", refreshCount);
  refreshCount();

  /* quick add buttons anywhere on the page */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]"); if (!b) return;
    var p = TP.byId(b.dataset.add); if (!p) return;
    TP.bag.add(p.id, "250", 1);
    TP.toast(TP.esc(p.name) + " added. <a href=\"cart.html\">View bag</a>");
  });
})();
