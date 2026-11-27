// Friday Radar view helpers: price math, verdicts and deal markup.
// Everything here is pure string building from the deal record; no network.

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= deal.sale) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savingDollars(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

export function money(n) {
  const s = n % 1 === 0 ? String(n) : n.toFixed(2);
  return "$" + s;
}

// Honest verdict from the discount alone: we never claim a price history
// we did not check, so the verdict is about the size of the cut.
export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (pct >= 60) return { label: "Deep cut", tone: "hot" };
  if (pct >= 50) return { label: "Strong deal", tone: "hot" };
  if (pct >= 40) return { label: "Solid deal", tone: "good" };
  if (pct >= 30) return { label: "Decent deal", tone: "good" };
  if (pct >= 20) return { label: "Fair deal", tone: "ok" };
  return { label: "Routine sale", tone: "ok" };
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(deal, checkedAt) {
  const pct = discountPct(deal);
  const verdict = verdictFor(deal);
  return (
    '<article class="card" data-id="' +
    deal.id +
    '">' +
    '<div class="card-top"><span class="store">' +
    escapeHtml(deal.store) +
    '</span><span class="cat">' +
    escapeHtml(deal.category) +
    "</span></div>" +
    '<h3 class="card-name"><a href="#/deal/' +
    deal.id +
    '">' +
    escapeHtml(deal.name) +
    "</a></h3>" +
    '<div class="price-row"><span class="sale">' +
    money(deal.sale) +
    '</span><span class="usual">' +
    money(deal.usual) +
    '</span><span class="pct">-' +
    pct +
    "%</span></div>" +
    '<p class="verdict verdict-' +
    verdict.tone +
    '">' +
    verdict.label +
    " &middot; save " +
    money(savingDollars(deal)) +
    "</p>" +
    '<p class="note">' +
    escapeHtml(deal.note) +
    "</p>" +
    '<p class="meta">Checked ' +
    escapeHtml(checkedAt) +
    "<br>Source: " +
    escapeHtml(deal.source) +
    "</p>" +
    '<a class="store-link" href="' +
    escapeHtml(deal.url) +
    '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) +
    " &rarr;</a>" +
    "</article>"
  );
}

export function dealDetail(deal, checkedAt) {
  const pct = discountPct(deal);
  const verdict = verdictFor(deal);
  return (
    '<section class="detail">' +
    '<p class="crumb"><a href="#/">&larr; All deals</a></p>' +
    '<div class="detail-top"><span class="store">' +
    escapeHtml(deal.store) +
    '</span><span class="cat">' +
    escapeHtml(deal.category) +
    "</span></div>" +
    "<h2>" +
    escapeHtml(deal.name) +
    "</h2>" +
    '<div class="detail-prices"><span class="sale big">' +
    money(deal.sale) +
    '</span><span class="usual big">' +
    money(deal.usual) +
    '</span><span class="pct big">-' +
    pct +
    "%</span></div>" +
    '<p class="verdict verdict-' +
    verdict.tone +
    ' big">' +
    verdict.label +
    " &middot; you save " +
    money(savingDollars(deal)) +
    "</p>" +
    '<p class="note big">' +
    escapeHtml(deal.note) +
    "</p>" +
    '<dl class="facts">' +
    "<dt>Store</dt><dd>" +
    escapeHtml(deal.store) +
    "</dd>" +
    "<dt>Category</dt><dd>" +
    escapeHtml(deal.category) +
    "</dd>" +
    "<dt>Sale price</dt><dd>" +
    money(deal.sale) +
    "</dd>" +
    "<dt>Usual price</dt><dd>" +
    money(deal.usual) +
    "</dd>" +
    "<dt>Discount</dt><dd>" +
    pct +
    "%</dd>" +
    "<dt>Price checked</dt><dd>" +
    escapeHtml(checkedAt) +
    "</dd>" +
    "<dt>Source</dt><dd>" +
    escapeHtml(deal.source) +
    "</dd>" +
    "</dl>" +
    '<a class="store-link big" href="' +
    escapeHtml(deal.url) +
    '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) +
    " &rarr;</a>" +
    '<p class="fine">Prices move during Black Friday. Confirm the price at checkout before you buy.</p>' +
    "</section>"
  );
}
