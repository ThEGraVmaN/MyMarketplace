(() => {
  function saveItem() {
    const m = location.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
    if (!m) return;
    const asin = m[1].toUpperCase();
    setTimeout(() => {
      const title = document.getElementById("productTitle")?.innerText.trim() || document.title;
      const price = document.querySelector(".a-price .a-offscreen, #priceblock_ourprice")?.innerText.trim() || "Price N/A";
      const img = document.getElementById("landingImage") || document.querySelector("#imgTagWrapperId img");
      MM.saveHistory({ id: `amz_${asin}`, title, price, image: img ? img.src : "", url: `${location.origin}/dp/${asin}`, source: location.hostname.replace("www.", "") });
    }, 1200);
  }

  function clean() {
    if (!MM.settings.enabled) return;
    if (MM.settings.hideSponsored) {
      document.querySelectorAll('.AdHolder, [data-component-type="s-ads-metrics"], .sbv-video-single-product').forEach((ad) => MM.hide(ad));
    }
    document.querySelectorAll('[data-component-type="s-search-result"]').forEach((card) => {
      if (card.dataset.mmHidden === "true") return;
      if (MM.settings.hideSponsored && card.classList.contains("AdHolder")) { MM.hide(card); return; }
      const priceSpan = card.querySelector(".a-price .a-offscreen");
      const explicitPrice = priceSpan ? MM.parsePrice(priceSpan.innerText) : undefined;
      if (!MM.matchesCommonFilters(card.innerText, { skipCity: true, explicitPrice })) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
