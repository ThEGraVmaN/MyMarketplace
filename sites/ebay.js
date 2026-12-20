(() => {
  function saveItem() {
    const m = location.pathname.match(/\/itm\/(?:[^/]+\/)?(\d{9,14})/);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector(".x-item-title__mainTitle, #itemTitle, h1")?.innerText.replace(/^Details about\s*/i, "").trim() || document.title;
      const price = document.querySelector(".x-price-primary span, #prcIsum")?.innerText.trim() || "Price N/A";
      const img = document.querySelector(".ux-image-carousel-item.active img, #icImg");
      MM.saveHistory({ id: `ebay_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}/itm/${m[1]}`, source: location.hostname.replace("www.", "") });
    }, 1200);
  }

  function clean() {
    MM.suppressMobileNags(["ebay://"]);
    if (!MM.settings.enabled) return;

    if (MM.settings.hideFurtherAway) {
      document.querySelectorAll("h2, h3, .srp-river-answer--REWRITE_START").forEach((el) => {
        if ((el.innerText || "").toLowerCase().includes("results matching fewer words")) {
          MM.hide(el.closest("li.srp-river-answer") || el.parentElement);
        }
      });
    }

    document.querySelectorAll("li.s-item, li.s-card").forEach((card) => {
      if (card.dataset.mmHidden === "true") return;
      const txt = card.innerText || "";
      if (txt.toLowerCase().includes("shop on ebay") && !card.querySelector(".s-item__price")) return;
      const priceText = card.querySelector(".s-item__price, .s-card__price")?.innerText.trim() || "";
      if (MM.settings.hideEbayRanges && /\b(to|bis|à|a)\b/i.test(priceText)) { MM.hide(card); return; }
      const explicitPrice = priceText ? MM.parsePrice(priceText) : undefined;
      if (!MM.matchesCommonFilters(txt, { explicitPrice })) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
