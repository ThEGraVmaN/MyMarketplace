(() => {
  function saveItem() {
    const m = location.pathname.match(/\/listing\/(\d+)/);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector("h1")?.innerText.trim() || document.title;
      const price = document.querySelector('[data-buy-box-region="price"] p, .wt-text-title-larger')?.innerText.trim() || "Price N/A";
      const img = document.querySelector('img[src*="etsystatic"]');
      MM.saveHistory({ id: `etsy_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}/listing/${m[1]}`, source: "Etsy" });
    }, 1200);
  }

  function clean() {
    if (!MM.settings.enabled) return;
    document.querySelectorAll("li.wt-list-unstyled, .v2-listing-card").forEach((card) => {
      if (card.dataset.mmHidden === "true") return;
      const txt = (card.innerText || "").toLowerCase();
      if (MM.settings.hideSponsored && (txt.includes("ad by etsy seller") || txt.includes("advertisement"))) {
        MM.hide(card); return;
      }
      if (!MM.matchesCommonFilters(txt, { skipCity: true })) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
