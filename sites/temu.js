(() => {
  function saveItem() {
    const m = location.pathname.match(/-g-(\d+)\.html/i);
    if (!m) return;
    setTimeout(() => {
      const title = document.querySelector("h1")?.innerText.trim() || document.title.split("|")[0].trim();
      let price = "Price N/A";
      for (const el of document.querySelectorAll("span, div")) {
        const t = el.innerText.trim();
        if (/^(CA\$|\$|£|€)\d+(\.\d{2})?$/.test(t)) { price = t; break; }
      }
      const img = document.querySelector('img[src*="kwcdn.com"]');
      MM.saveHistory({ id: `temu_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}${location.pathname}`, source: "Temu" });
    }, 1500);
  }

  function clean() {
    MM.suppressMobileNags(["temu://"]);
    if (!MM.settings.enabled) return;

    // Suppress spin-wheel & "Download App" overlays
    if (MM.settings.suppressAppPrompts) {
      document.querySelectorAll('[role="dialog"], [class*="modal"]').forEach((dlg) => {
        const t = (dlg.innerText || "").toLowerCase();
        if (t.includes("temu app") || t.includes("spin") || t.includes("free gift") || t.includes("qr code")) {
          MM.hide(dlg);
        }
      });
    }

    document.querySelectorAll('a[href*="-g-"]').forEach((link) => {
      const card = link.closest('[data-tooltip], [class*="goods"], div[style*="width"]') || link.parentElement;
      if (!card || card.dataset.mmHidden === "true" || card.innerText.length < 8) return;
      if (!MM.matchesCommonFilters(card.innerText, { skipCity: true })) MM.hide(card);
    });
  }

  MM.init(() => { saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) saveItem(); clean(); });
})();
