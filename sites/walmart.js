(() => {
  function saveItem() {
    const m = location.pathname.match(/\/ip\/(?:[^/]+\/)?(\d+)/);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector("h1")?.innerText.trim() || document.title;
      const price = document.querySelector('[itemprop="price"], [data-testid="price-wrap"]')?.innerText.trim() || "Price N/A";
      const img = document.querySelector('img[src*="walmartimages"]');
      MM.saveHistory({ id: `wm_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}/ip/${m[1]}`, source: "Walmart" });
    }, 1200);
  }

  function clean() {
    if (!MM.settings.enabled) return;
    document.querySelectorAll('[data-item-id], [data-testid="list-view"]').forEach((card) => {
      if (card.dataset.mmHidden === "true") return;
      const txt = (card.innerText || "").toLowerCase();
      if (MM.settings.walmartFirstPartyOnly && txt.includes("sold and shipped by") && !txt.includes("walmart")) {
        MM.hide(card); return;
      }
      if (!MM.matchesCommonFilters(txt, { skipCity: true })) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
