(() => {
  function saveItem() {
    const m = location.pathname.match(/\/(?:buy-sell|articles)\/[^/]+-(\d+)/);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector("h1")?.innerText.trim() || document.title;
      const price = document.querySelector('[class*="price"]')?.innerText.trim() || "Price N/A";
      const img = document.querySelector('img[src*="karrot"]');
      MM.saveHistory({ id: `karrot_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}${location.pathname}`, source: "Karrot" });
    }, 1200);
  }

  function clean() {
    MM.suppressMobileNags(["karrot://"]);
    if (!MM.settings.enabled) return;
    document.querySelectorAll('a[href*="/buy-sell/"], a[href*="/articles/"]').forEach((link) => {
      const card = link.closest("article, li, div[class]") || link.parentElement;
      if (!card || card.dataset.mmHidden === "true" || card.innerText.length < 10) return;
      if (MM.settings.hideSponsored && (card.innerText || "").toLowerCase().includes("verified business")) {
        MM.hide(card); return;
      }
      if (!MM.matchesCommonFilters(card.innerText)) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
