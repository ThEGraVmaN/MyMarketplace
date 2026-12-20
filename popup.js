const DEFAULT_SETTINGS = {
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
};

function buildUrl(parts, path, params) {
  const url = new URL(path, "https://" + parts.join("."));
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
}

const QUICK_SITES = [
  { name: "Facebook", build: (q) => buildUrl(["www", "facebook", "com"], "/marketplace/search/", { query: decodeURIComponent(q), exact: "true", sortBy: "creation_time_descend" }) },
  { name: "Kijiji", build: (q) => "https://" + ["www", "kijiji", "ca"].join(".") + "/b-canada/" + q + "/k0l0" },
  { name: "Amazon", build: (q) => buildUrl(["www", "amazon", "com"], "/s", { k: decodeURIComponent(q) }) },
  { name: "eBay", build: (q) => buildUrl(["www", "ebay", "com"], "/sch/i.html", { _nkw: decodeURIComponent(q), _sop: "10" }) },
  { name: "AliExpress", build: (q) => buildUrl(["www", "aliexpress", "com"], "/wholesale", { SearchText: decodeURIComponent(q) }) },
  { name: "Alibaba", build: (q) => buildUrl(["www", "alibaba", "com"], "/trade/search", { SearchText: decodeURIComponent(q) }) },
  { name: "Temu", build: (q) => buildUrl(["www", "temu", "com"], "/search_result.html", { search_key: decodeURIComponent(q) }) },
  { name: "Craigslist", build: (q) => buildUrl(["www", "craigslist", "org"], "/search/sss", { query: decodeURIComponent(q) }) },
  { name: "Karrot", build: (q) => buildUrl(["www", "karrotmarket", "com"], "/buy-sell/", { search: decodeURIComponent(q) }) },
  { name: "Etsy", build: (q) => buildUrl(["www", "etsy", "com"], "/search", { q: decodeURIComponent(q) }) },
  { name: "Walmart", build: (q) => buildUrl(["www", "walmart", "com"], "/search", { q: decodeURIComponent(q) }) },
  { name: "Poshmark", build: (q) => buildUrl(["poshmark", "com"], "/search", { query: decodeURIComponent(q) }) },
  { name: "Depop", build: (q) => buildUrl(["www", "depop", "com"], "/search/", { q: decodeURIComponent(q) }) }
];

const checkboxes = [
  "enabled", "hideFurtherAway", "hideSponsored", "hideEbayRanges",
  "walmartFirstPartyOnly", "dedupeCraigslist", "enforceExactSort", "suppressAppPrompts"
];
const textInputs = ["mustInclude", "excludeWords", "allowedCities", "minPrice", "maxPrice", "maxMoq"];

function updateToggleUI(isEnabled) {
  const statusText = document.getElementById("statusText");
  const filterPanel = document.getElementById("filterPanel");
  statusText.textContent = isEnabled ? "Active" : "Paused";
  statusText.style.color = isEnabled ? "#45bd62" : "#b0b3b8";
  filterPanel.classList.toggle("paused", !isEnabled);
}

function appendWords(settings, words) {
  const el = document.getElementById("excludeWords");
  el.value = el.value.trim() ? `${el.value.trim()}, ${words}` : words;
  settings.excludeWords = el.value;
  chrome.storage.local.set({ settings });
}

chrome.storage.local.get(["settings", "history"], (res) => {
  const settings = { ...DEFAULT_SETTINGS, ...(res.settings || {}) };
  updateToggleUI(settings.enabled);

  checkboxes.forEach((id) => {
    const el = document.getElementById(id);
    el.checked = settings[id];
    el.addEventListener("change", () => {
      settings[id] = el.checked;
      if (id === "enabled") updateToggleUI(el.checked);
      chrome.storage.local.set({ settings });
    });
  });

  textInputs.forEach((id) => {
    const el = document.getElementById(id);
    el.value = settings[id];
    el.addEventListener("input", () => {
      settings[id] = el.value;
      chrome.storage.local.set({ settings });
    });
  });

  document.getElementById("fillCommonJunk").addEventListener("click", () => {
    appendWords(settings, "iso, wanted, wtbuy, parts only, broken, financing, monthly");
  });

  document.getElementById("fillBaitWords").addEventListener("click", () => {
    appendWords(settings, "case only, cable only, shell only, bracket only, cover only, sticker, box only");
  });

  // Render Quick Search Launcher Pills
  const pillsContainer = document.getElementById("quickPills");
  QUICK_SITES.forEach((site) => {
    const btn = document.createElement("button");
    btn.className = "pill-btn";
    btn.textContent = site.name;
    btn.addEventListener("click", () => {
      const rawQ = document.getElementById("quickQuery").value.trim();
      if (!rawQ) {
        document.getElementById("quickQuery").focus();
        return;
      }
      const encoded = encodeURIComponent(rawQ);
      window.open(site.build(encoded), "_blank");
    });
    pillsContainer.appendChild(btn);
  });

  renderHistory(res.history || []);
});

function renderHistory(history) {
  const container = document.getElementById("history-list");
  container.textContent = "";

  if (history.length === 0) {
    const empty = document.createElement("div");
    empty.style.cssText = "font-size:12px; color:#8a8d91; padding:6px 0;";
    empty.textContent = "No listings viewed yet. Open any listing to lock it in here.";
    container.appendChild(empty);
    return;
  }

  history.forEach((item) => {
    const timeStr = new Date(item.viewedAt).toLocaleDateString([], {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
    });

    const a = document.createElement("a");
    a.className = "item-card";
    a.href = item.url;
    a.target = "_blank";

    const img = document.createElement("img");
    img.src = item.image || "";
    img.alt = "";

    const info = document.createElement("div");
    info.className = "item-info";

    const title = document.createElement("div");
    title.className = "item-title";
    title.textContent = item.title;

    const meta = document.createElement("div");
    meta.className = "item-meta";

    if (item.source) {
      const badge = document.createElement("span");
      badge.className = "source-tag";
      badge.textContent = item.source;
      meta.appendChild(badge);
    }

    meta.appendChild(document.createTextNode(`${item.price} \u2022 ${timeStr}`));
    info.append(title, meta);
    a.append(img, info);
    container.appendChild(a);
  });
}

document.getElementById("clearHistory").addEventListener("click", () => {
  chrome.storage.local.set({ history: [] }, () => renderHistory([]));
});

