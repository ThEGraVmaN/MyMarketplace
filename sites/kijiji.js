(() => {
  function saveItem() {
    const m = location.pathname.match(/\/(?:v-[^/]+\/[^/]+\/[^/]+\/|s-anzeige\/[^/]+\/)(\d{7,})/);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector("h1")?.innerText.trim() || document.title.split("|")[0].trim();
      const price = document.querySelector('[class*="priceWrapper"], [itemprop="price"], #viewad-price')?.innerText.trim() || "Price N/A";
      const img = document.querySelector('img[src*="kijiji"], img[src*="classistatic"]');
      MM.saveHistory({ id: `kij_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}${location.pathname}`, source: location.hostname.replace("www.", "") });
    }, 1200);
  }

  function clean() {
    MM.suppressMobileNags(["kijiji://"]);
    if (!MM.settings.enabled) return;
    document.querySelectorAll('[data-testid="listing-card"], li[data-listing-id], .search-item, article.aditem').forEach((card) => {
      if (card.dataset.mmHidden === "true") return;
      if (MM.settings.hideSponsored && (card.classList.contains("top-feature") || card.querySelector('[data-testid="top-ad-badge"], .top-ad-badge'))) {
        MM.hide(card); return;
      }
      if (!MM.matchesCommonFilters(card.innerText)) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
