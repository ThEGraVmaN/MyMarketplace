window.MM = {
  DEFAULT_SETTINGS: {
    enabled: true,
    hideFurtherAway: true,
    hideSponsored: true,
    hideEbayRanges: false,
    walmartFirstPartyOnly: false,
    dedupeCraigslist: true,
    enforceExactSort: true,
    suppressAppPrompts: true,
    mustInclude: "",
    excludeWords: "",
    allowedCities: "",
    minPrice: "",
    maxPrice: "",
    maxMoq: ""
  },

  settings: null,

  init(onUpdate) {
    this.settings = { ...this.DEFAULT_SETTINGS };
    chrome.storage.local.get(["settings"], (res) => {
      if (res.settings) {
        this.settings = { ...this.DEFAULT_SETTINGS, ...res.settings };
      }
      onUpdate();
    });

    chrome.storage.onChanged.addListener((changes) => {
      if (changes.settings) {
        this.settings = { ...this.DEFAULT_SETTINGS, ...changes.settings.newValue };
        this.resetHidden();
        onUpdate();
      }
    });
  },

  resetHidden() {
    document.querySelectorAll('[data-mm-hidden="true"]').forEach((el) => {
      el.style.display = "";
      delete el.dataset.mmHidden;
      delete el.dataset.mmAppBlocked;
    });
  },

  parseList(str) {
    return String(str || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  },

  hide(el) {
    if (el && el.style.display !== "none") {
      el.style.display = "none";
      el.dataset.mmHidden = "true";
    }
  },

  parsePrice(text) {
    if (!text) return null;
    const match = text.match(/(?:ca\$|us\$|a\$|\$|£|€|¥|₹)\s?([\d.,]+)/i);
    if (!match) return null;
    const raw = match[1];
    const normalized =
      raw.includes(",") && !raw.includes(".")
        ? raw.replace(",", ".")
        : raw.replace(/,/g, "");
    const num = parseFloat(normalized);
    return isNaN(num) ? null : num;
  },

  matchesCommonFilters(cardText, options = {}) {
    const s = this.settings;
    if (!s.enabled) return true;

    const text = (cardText || "").toLowerCase();
    const includeList = this.parseList(s.mustInclude);
    const excludeList = this.parseList(s.excludeWords);
    const cityList = this.parseList(s.allowedCities);
    const minP = s.minPrice !== "" ? Number(s.minPrice) : null;
    const maxP = s.maxPrice !== "" ? Number(s.maxPrice) : null;

    if (s.hideSponsored && !options.skipSponsored) {
      if (/\b(sponsored|gesponsert|sponsorisé|patrocinado|sponsorizzato|anzeige|promoted|featured|top ad)\b/i.test(text)) {
        return false;
      }
    }

    if (excludeList.length > 0 && excludeList.some((w) => text.includes(w))) {
      return false;
    }

    if (includeList.length > 0 && !includeList.some((w) => text.includes(w))) {
      return false;
    }

    if (!options.skipCity && cityList.length > 0 && !cityList.some((c) => text.includes(c))) {
      return false;
    }

    if (minP !== null || maxP !== null) {
      const priceVal = options.explicitPrice !== undefined ? options.explicitPrice : this.parsePrice(text);
      if (priceVal !== null) {
        if (minP !== null && priceVal < minP) return false;
        if (maxP !== null && priceVal > maxP) return false;
      } else if (/\b(free|gratis|zu verschenken)\b/i.test(text) && minP !== null && minP > 0) {
        return false;
      }
    }

    return true;
  },

  suppressMobileNags(extraSchemes = []) {
    if (!this.settings.enabled || !this.settings.suppressAppPrompts) return;

    const schemes = ["intent://", ...extraSchemes];
    schemes.forEach((scheme) => {
      document.querySelectorAll(`a[href^="${scheme}"]`).forEach((link) => {
        link.removeAttribute("href");
        this.hide(link);
      });
    });

    const phrases = [
      "open in app", "open in the facebook app", "use the facebook app",
      "get the app", "continue in app", "open in temu", "open aliexpress app"
    ];

    document.querySelectorAll("div, span, a, button").forEach((el) => {
      if (el.dataset.mmAppBlocked === "true") return;
      const t = (el.innerText || "").trim().toLowerCase();
      if (phrases.includes(t)) {
        let box = el.parentElement;
        for (let i = 0; i < 5 && box; i++) {
          const rect = box.getBoundingClientRect();
          if (rect.height > 20 && rect.height < 240 && box.id !== "root") {
            this.hide(box);
            box.dataset.mmAppBlocked = "true";
            break;
          }
          box = box.parentElement;
        }
      }
    });
  },

  saveHistory(entry) {
    if (!entry || !entry.id) return;
    chrome.storage.local.get(["history"], (res) => {
      let history = (res.history || []).filter((item) => item.id !== entry.id);
      history.unshift({
        id: entry.id,
        title: entry.title || "Saved Listing",
        price: entry.price || "Price N/A",
        image: entry.image || "",
        url: entry.url,
        source: entry.source || location.hostname.replace("www.", ""),
        viewedAt: Date.now()
      });
      if (history.length > 60) history = history.slice(0, 60);
      chrome.storage.local.set({ history });
    });
  },

  observe(callback) {
    let lastUrl = location.href;
    const obs = new MutationObserver(() => {
      const urlChanged = location.href !== lastUrl;
      if (urlChanged) lastUrl = location.href;
      callback(urlChanged);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }
};
