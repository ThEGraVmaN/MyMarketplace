(() => {
  function saveItem() {
    const m = location.pathname.match(/\/item\/(\d+)\.html/i);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector("h1")?.innerText.trim() || document.title.split("-")[0].trim();
      const price = document.querySelector('[class*="price--current"], [class*="product-price-value"]')?.innerText.trim() || "Price N/A";
      const img = document.querySelector('img[src*="alicdn"]');
      MM.saveHistory({ id: `ali_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}/item/${m[1]}.html`, source: "AliExpress" });
    }, 1500);
  }

  function clean() {
    MM.suppressMobileNags(["aliexpress://"]);
    if (!MM.settings.enabled) return;

    // Hide forced login / app download modals
    if (MM.settings.suppressAppPrompts) {
      document.querySelectorAll('[class*="comet-modal-wrap"], [class*="pop-box"]').forEach((modal) => {
        if ((modal.innerText || "").toLowerCase().includes("app")) MM.hide(modal);
      });
    }

    document.querySelectorAll('a[href*="/item/"]').forEach((link) => {
      const card = link.closest('[class*="card"], [class*="gallery"], [class*="item"]') || link.parentElement;
      if (!card || card.dataset.mmHidden === "true" || card.innerText.length < 10) return;
      if (!MM.matchesCommonFilters(card.innerText, { skipCity: true })) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
