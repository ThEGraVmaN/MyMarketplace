(() => {
  function saveItem() {
    const m = location.pathname.match(/\/product-detail\/[^_]+_(\d+)\.html/i);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector("h1")?.innerText.trim() || document.title;
      const price = document.querySelector('[class*="price"], .ma-ref-price')?.innerText.trim() || "Price N/A";
      const img = document.querySelector('img[src*="alicdn"]');
      MM.saveHistory({ id: `baba_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}${location.pathname}`, source: "Alibaba" });
    }, 1500);
  }

  function clean() {
    MM.suppressMobileNags(["alibaba://"]);
    if (!MM.settings.enabled) return;
    const maxMoq = MM.settings.maxMoq !== "" ? Number(MM.settings.maxMoq) : null;

    document.querySelectorAll('.organic-list-offer, .J-offer-wrapper, [data-content="abox"]').forEach((card) => {
      if (card.dataset.mmHidden === "true") return;
      const txt = (card.innerText || "").toLowerCase();

      // Alibaba Max MOQ filter (e.g. "Min. order: 100 pieces" or "MOQ: 50")
      if (maxMoq !== null) {
        const moqMatch = txt.match(/(?:min\.?\s*order|moq)\s*:?\s*(\d+)/i);
        if (moqMatch && Number(moqMatch[1]) > maxMoq) {
          MM.hide(card);
          return;
        }
      }

      if (!MM.matchesCommonFilters(txt, { skipCity: true })) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
