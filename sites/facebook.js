(() => {
  function enforceParams() {
    if (!MM.settings.enabled || !MM.settings.enforceExactSort) return;
    if (!location.pathname.startsWith("/marketplace/") || !location.pathname.includes("/search")) return;
    const url = new URL(location.href);
    let changed = false;
    if (url.searchParams.get("exact") !== "true") { url.searchParams.set("exact", "true"); changed = true; }
    if (!url.searchParams.has("sortBy")) { url.searchParams.set("sortBy", "creation_time_descend"); changed = true; }
    if (changed) window.history.replaceState({}, "", url.toString());
  }

  function saveItem() {
    const m = location.pathname.match(/\/marketplace\/item\/(\d+)/);
    if (!m) return;
    setTimeout(() => {
      const h1 = document.querySelector("h1");
      const title = h1 ? h1.innerText.trim() : document.title.replace(" | Facebook", "").trim();
      let price = "Price N/A";
      for (const s of document.querySelectorAll("span")) {
        const t = s.innerText.trim();
        if (/^(CA\$|\$|Free)\s?\d*/i.test(t) && t.length < 20) { price = t; break; }
      }
      const img = document.querySelector('img[src*="scontent"]');
      MM.saveHistory({ id: `fb_${m[1]}`, title, price, image: img ? img.src : "", url: `${location.origin}/marketplace/item/${m[1]}/`, source: "Facebook" });
    }, 1500);
  }

  function clean() {
    MM.suppressMobileNags(["fb://"]);
    if (!MM.settings.enabled || !location.pathname.startsWith("/marketplace")) return;

    if (MM.settings.hideFurtherAway) {
      document.querySelectorAll("span, h2, h3").forEach((el) => {
        const t = (el.innerText || "").trim().toLowerCase();
        if (t === "results from further away" || t === "outside your search area" || t.startsWith("more from further away")) {
          let sec = el.parentElement;
          for (let i = 0; i < 6 && sec; i++) {
            if (sec.querySelectorAll('a[href*="/marketplace/item/"]').length > 1) { MM.hide(sec); break; }
            sec = sec.parentElement;
          }
        }
      });
    }

    document.querySelectorAll('a[href*="/marketplace/item/"]').forEach((link) => {
      const card = link.closest("div[class]") || link.parentElement;
      if (!card || card.dataset.mmHidden === "true") return;
      if (!MM.matchesCommonFilters(card.innerText)) MM.hide(card);
    });
  }

  MM.init(() => { enforceParams(); saveItem(); clean(); });
  MM.observe((urlChanged) => { if (urlChanged) { enforceParams(); saveItem(); } clean(); });
})();
