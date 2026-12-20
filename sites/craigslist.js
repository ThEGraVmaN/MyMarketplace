(() => {
  function saveItem() {
    const m = location.pathname.match(/\/d\/[^/]+\/(\d+)\.html/);
    if (!m) return;
    const title = document.getElementById("titletextonly")?.innerText.trim() || document.title;
    const price = document.querySelector(".price")?.innerText.trim() || "Price N/A";
    const img = document.querySelector(".gallery img, #thumbs img");
    MM.saveHistory({ id: `cl_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}${location.pathname}`, source: "Craigslist" });
  }

  function clean() {
    if (!MM.settings.enabled) return;
    const seenTitles = new Set();

    document.querySelectorAll("li.cl-static-search-result, li.cl-search-result, .result-row").forEach((card) => {
      if (card.dataset.mmHidden === "true") return;
      const titleEl = card.querySelector(".title, .titlestring, .result-title");
      const normTitle = (titleEl?.innerText || "").trim().toLowerCase();

      // Deduplicate relisted Craigslist spam
      if (MM.settings.dedupeCraigslist && normTitle) {
        if (seenTitles.has(normTitle)) { MM.hide(card); return; }
        seenTitles.add(normTitle);
      }

      if (!MM.matchesCommonFilters(card.innerText)) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
