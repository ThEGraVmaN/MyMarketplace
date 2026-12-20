(() => {
  function saveItem() {
    const isPosh = location.hostname.includes("poshmark");
    const m = isPosh
      ? location.pathname.match(/\/listing\/[^/]+-([a-f0-9]{24})/i)
      : location.pathname.match(/\/products\/([^/]+)/i);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector("h1")?.innerText.trim() || document.title;
      const price = document.querySelector('[data-test="listing-price"], [class*="Price"], h4')?.innerText.trim() || "Price N/A";
      const img = document.querySelector('img[src*="poshmark"], img[src*="depop"]');
      MM.saveHistory({
        id: `${isPosh ? "posh" : "depop"}_${m[1]}`,
        title,
        price,
        image: img ? img.src : "",
        url: `${location.origin}${location.pathname}`,
        source: isPosh ? "Poshmark" : "Depop"
      });
    }, 1200);
  }

  function clean() {
    if (!MM.settings.enabled) return;
    document.querySelectorAll('[data-test="tile"], .tile, li[class*="ProductCard"], [class*="styles__ProductCard"]').forEach((card) => {
      if (card.dataset.mmHidden === "true") return;
      if (!MM.matchesCommonFilters(card.innerText, { skipCity: true })) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
