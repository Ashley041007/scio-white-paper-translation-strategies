const state = {
  entries: [],
  filtered: [],
  sortKey: "id",
  sortDirection: "asc",
  selectedTerm: "",
  charts: {},
};

const CATEGORY_LABELS = {
  literal_translation: { en: "Literal translation", zh: "直譯", shortEn: "Literal", shortZh: "直譯" },
  free_translation: { en: "Free translation", zh: "意譯", shortEn: "Free", shortZh: "意譯" },
  cultural_substitution: { en: "Cultural substitution", zh: "文化替換", shortEn: "Cultural", shortZh: "文化" },
  omission: { en: "Omission", zh: "省略", shortEn: "Omission", shortZh: "省略" },
  unclassified: { en: "Unclassified", zh: "未分類", shortEn: "Unclassified", shortZh: "未分類" },
};
const CODEBOOK_CATEGORIES = [
  "literal_translation",
  "free_translation",
  "cultural_substitution",
  "omission",
];

const ui = {
  all: { en: "All", zh: "全部" },
  yes: { en: "Yes", zh: "是" },
  no: { en: "No", zh: "否" },
};

function language() {
  return window.siteLanguage ? window.siteLanguage() : "en";
}

function localize(map) {
  return map[language()] || map.en;
}

function categoryKey(entry) {
  return entry.category || "unclassified";
}

function categoryName(key) {
  return localize(CATEGORY_LABELS[key] || CATEGORY_LABELS.unclassified);
}

function categoryShort(key) {
  const labels = CATEGORY_LABELS[key] || CATEGORY_LABELS.unclassified;
  return language() === "zh" ? labels.shortZh : labels.shortEn;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalizeSearch(entry) {
  return [
    entry.source_text,
    entry.target_text,
    entry.source_doc,
    entry.source_doc_zh,
    entry.section_zh,
    entry.section_en,
    categoryName(categoryKey(entry)),
  ].join(" ").toLowerCase();
}

function readUrlState() {
  const params = new URLSearchParams(location.search);
  const category = params.get("category") || "";
  document.getElementById("searchInput").value = params.get("q") || "";
  document.getElementById("categoryFilter").value = category;
  document.getElementById("yearFilter").value = params.get("year") || "";
  document.getElementById("documentFilter").value = params.get("doc") || "";
  document.getElementById("checkedFilter").value = params.get("checked") || "";
  state.selectedTerm = params.get("term") || "";
}

function writeUrlState() {
  const params = new URLSearchParams();
  const values = {
    q: document.getElementById("searchInput").value.trim(),
    category: document.getElementById("categoryFilter").value,
    year: document.getElementById("yearFilter").value,
    doc: document.getElementById("documentFilter").value,
    checked: document.getElementById("checkedFilter").value,
    term: state.selectedTerm,
  };
  Object.entries(values).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const next = `${location.pathname}${params.size ? `?${params}` : ""}`;
  history.replaceState(null, "", next);
}

function initializeOptions() {
  const presentCategories = new Set(state.entries.map(categoryKey));
  const categories = [...new Set([...CODEBOOK_CATEGORIES, ...presentCategories])]
    .sort((a, b) => categoryName(a).localeCompare(categoryName(b)));
  const years = [...new Set(state.entries.map((entry) => entry.year))].sort();
  const documents = [...new Map(state.entries.map((entry) => [entry.source_doc, entry.source_doc])).entries()]
    .sort((a, b) => a[0].localeCompare(b[0]));

  const categoryFilter = document.getElementById("categoryFilter");
  categoryFilter.innerHTML = `<option value="">${localize(ui.all)}</option>` + categories
    .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(categoryName(category))}</option>`)
    .join("");

  const yearFilter = document.getElementById("yearFilter");
  yearFilter.innerHTML = `<option value="">${localize(ui.all)}</option>` + years
    .map((year) => `<option value="${year}">${year}</option>`)
    .join("");

  const documentFilter = document.getElementById("documentFilter");
  documentFilter.innerHTML = `<option value="">${localize(ui.all)}</option>` + documents
    .map(([value]) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)
    .join("");
}

function applyFilters() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const year = document.getElementById("yearFilter").value;
  const documentValue = document.getElementById("documentFilter").value;
  const checked = document.getElementById("checkedFilter").value;

  state.filtered = state.entries.filter((entry) => {
    if (query && !normalizeSearch(entry).includes(query)) return false;
    if (category && categoryKey(entry) !== category) return false;
    if (year && String(entry.year) !== year) return false;
    if (documentValue && entry.source_doc !== documentValue) return false;
    if (checked && entry.human_checked !== checked) return false;
    return true;
  });

  if (state.selectedTerm && query !== state.selectedTerm.toLowerCase()) {
    document.getElementById("searchInput").value = state.selectedTerm;
    return applyFilters();
  }

  writeUrlState();
  render();
}

function sortEntries(entries) {
  return [...entries].sort((a, b) => {
    const left = String(a[state.sortKey] ?? "");
    const right = String(b[state.sortKey] ?? "");
    const comparison = left.localeCompare(right, undefined, { numeric: true });
    return state.sortDirection === "asc" ? comparison : -comparison;
  });
}

function renderMetrics() {
  document.getElementById("metricEntries").textContent = state.filtered.length;
  document.getElementById("metricDocuments").textContent = new Set(state.filtered.map((entry) => entry.source_doc)).size;
  document.getElementById("metricChecked").textContent = state.filtered.filter((entry) => entry.human_checked === "yes").length;
  document.getElementById("metricCategories").textContent = CODEBOOK_CATEGORIES.length;
  document.getElementById("resultCount").textContent = state.filtered.length;
}

function countBy(entries, keyFn) {
  const counts = new Map();
  entries.forEach((entry) => {
    const key = keyFn(entry);
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return counts;
}

function chartTheme() {
  return {
    ink: "#17303c",
    muted: "#65747b",
    line: "#d5cdbf",
    surface: "#fffdf8",
    palette: ["#9d7739", "#a04e40", "#2f7771", "#78618c", "#758d62"],
    font: 'Aptos, "Segoe UI", Arial, sans-serif',
  };
}

function initChart(id) {
  if (!state.charts[id]) {
    state.charts[id] = echarts.init(document.getElementById(id), null, { renderer: "canvas" });
  }
  return state.charts[id];
}

function renderSankey() {
  const chart = initChart("sankeyChart");
  const theme = chartTheme();
  const docCounts = countBy(state.filtered, (entry) => entry.source_doc);
  const categoryCounts = countBy(state.filtered, categoryKey);
  const docs = [...docCounts.keys()].sort();
  const categories = [...categoryCounts.keys()].sort((a, b) => categoryName(a).localeCompare(categoryName(b)));
  const nodes = [
    ...docs.map((doc) => ({ name: doc, itemStyle: { color: "#667b82" } })),
    ...categories.map((key) => ({ name: categoryShort(key) })),
  ];
  const linksMap = new Map();
  state.filtered.forEach((entry) => {
    const source = entry.source_doc;
    const target = categoryShort(categoryKey(entry));
    const key = `${source}\u0000${target}`;
    linksMap.set(key, (linksMap.get(key) || 0) + 1);
  });
  const links = [...linksMap.entries()].map(([key, value]) => {
    const [source, target] = key.split("\u0000");
    return { source, target, value };
  });
  chart.setOption({
    color: theme.palette,
    tooltip: { trigger: "item" },
    series: [{
      type: "sankey",
      left: 10,
      right: 74,
      top: 12,
      bottom: 12,
      nodeGap: 12,
      nodeWidth: 12,
      label: { color: theme.ink, fontFamily: theme.font, fontSize: 11, overflow: "truncate", width: 130 },
      lineStyle: { color: "gradient", opacity: 0.22, curveness: 0.45 },
      data: nodes,
      links,
      emphasis: { focus: "adjacency" },
    }],
  }, true);
  chart.off("click");
  chart.on("click", (params) => {
    if (params.dataType === "edge") return;
    const category = categories.find((key) => categoryShort(key) === params.name);
    if (category) {
      document.getElementById("categoryFilter").value = category;
      applyFilters();
    } else if (docs.includes(params.name)) {
      document.getElementById("documentFilter").value = params.name;
      applyFilters();
    }
  });
}

function renderTreemap() {
  const chart = initChart("treemapChart");
  const theme = chartTheme();
  const hierarchy = new Map();
  state.filtered.forEach((entry) => {
    const key = categoryKey(entry);
    if (!hierarchy.has(key)) hierarchy.set(key, new Map());
    const docs = hierarchy.get(key);
    docs.set(entry.source_doc, (docs.get(entry.source_doc) || 0) + 1);
  });
  const data = [...hierarchy.entries()].map(([key, docs], index) => ({
    name: categoryShort(key),
    value: [...docs.values()].reduce((sum, value) => sum + value, 0),
    itemStyle: { color: theme.palette[index % theme.palette.length] },
    children: [...docs.entries()].map(([name, value]) => ({
      name,
      value,
      itemStyle: { color: theme.palette[index % theme.palette.length] },
    })),
  }));
  chart.setOption({
    tooltip: { formatter: ({ name, value }) => `${escapeHtml(name)}: ${value}` },
    series: [{
      type: "treemap",
      roam: false,
      breadcrumb: { show: false },
      top: 6,
      left: 6,
      right: 6,
      bottom: 6,
      label: { color: "#fff", fontFamily: theme.font, fontSize: 11, overflow: "truncate" },
      upperLabel: { show: true, height: 24, color: "#fff", fontFamily: theme.font },
      data,
      levels: [
        { itemStyle: { borderColor: theme.surface, borderWidth: 3, gapWidth: 3 } },
        { itemStyle: { borderColor: theme.surface, borderWidth: 2, gapWidth: 2 } },
      ],
    }],
  }, true);
  chart.off("click");
  chart.on("click", (params) => {
    const category = [...hierarchy.keys()].find((key) => categoryShort(key) === params.name);
    if (category) {
      document.getElementById("categoryFilter").value = category;
      applyFilters();
      return;
    }
    const documents = [...new Set(state.entries.map((entry) => entry.source_doc))];
    if (documents.includes(params.name)) {
      document.getElementById("documentFilter").value = params.name;
      applyFilters();
    }
  });
}

function renderHeatmap() {
  const chart = initChart("heatmapChart");
  const theme = chartTheme();
  const years = [...new Set(state.entries.map((entry) => entry.year))].sort();
  const categories = [...CODEBOOK_CATEGORIES];
  const counts = new Map();
  state.filtered.forEach((entry) => {
    const key = `${entry.year}\u0000${categoryKey(entry)}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  const data = [];
  years.forEach((year, yIndex) => {
    categories.forEach((category, xIndex) => {
      data.push([xIndex, yIndex, counts.get(`${year}\u0000${category}`) || 0]);
    });
  });
  const max = Math.max(1, ...data.map((row) => row[2]));
  chart.setOption({
    tooltip: {
      formatter: ({ value }) => `${categoryName(categories[value[0]])}<br>${years[value[1]]}: ${value[2]}`,
    },
    grid: { left: 56, right: 24, top: 12, bottom: 82 },
    xAxis: {
      type: "category",
      data: categories.map(categoryShort),
      axisLabel: { color: theme.muted, fontFamily: theme.font, interval: 0, rotate: 0, width: 110, overflow: "break", lineHeight: 14 },
      axisLine: { lineStyle: { color: theme.line } },
    },
    yAxis: {
      type: "category",
      data: years,
      axisLabel: { color: theme.muted, fontFamily: theme.font },
      axisLine: { lineStyle: { color: theme.line } },
    },
    visualMap: {
      min: 0,
      max,
      calculable: true,
      orient: "horizontal",
      left: "center",
      bottom: 8,
      inRange: { color: ["#f2eadb", "#c59c56", "#a04e40"] },
      textStyle: { color: theme.muted },
    },
    series: [{
      type: "heatmap",
      data,
      label: { show: true, color: theme.ink, fontFamily: theme.font, fontSize: 10 },
      emphasis: { itemStyle: { borderColor: theme.ink, borderWidth: 1 } },
    }],
  }, true);
  chart.off("click");
  chart.on("click", ({ value }) => {
    document.getElementById("categoryFilter").value = categories[value[0]];
    document.getElementById("yearFilter").value = String(years[value[1]]);
    applyFilters();
  });
}

function topTerms(entries) {
  const stop = new Set(["the", "and", "of", "to", "in", "a", "an", "is", "are", "for", "on", "by", "with", "that", "this", "its", "as", "from", "be", "will", "has", "have", "we", "our", "it", "not", "中国", "我们"]);
  const counts = new Map();
  entries.forEach((entry) => {
    const text = `${entry.target_text} ${entry.source_text}`;
    const tokens = text.match(/[A-Za-z]{4,}|[\u4e00-\u9fff]{2,6}/g) || [];
    tokens.forEach((token) => {
      const value = token.toLowerCase();
      if (!stop.has(value)) counts.set(token, (counts.get(token) || 0) + 1);
    });
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
}

function highlightTerm(text, term) {
  if (!term) return escapeHtml(text);
  const index = text.toLowerCase().indexOf(term.toLowerCase());
  if (index < 0) return escapeHtml(text);
  const before = text.slice(0, index);
  const match = text.slice(index, index + term.length);
  const after = text.slice(index + term.length);
  return `${escapeHtml(before)}<button class="kwic-term" data-term="${escapeHtml(match)}">${escapeHtml(match)}</button>${escapeHtml(after)}`;
}

function renderKwic() {
  const cloud = document.getElementById("termCloud");
  const list = document.getElementById("kwicResults");
  const contextSize = Number(document.getElementById("contextRange").value);
  document.getElementById("contextOutput").textContent = contextSize;
  const terms = topTerms(state.filtered);
  cloud.innerHTML = terms.map(([term, count]) =>
    `<button type="button" data-term="${escapeHtml(term)}">${escapeHtml(term)} · ${count}</button>`
  ).join("");

  let rows = state.filtered;
  if (state.selectedTerm) {
    const lower = state.selectedTerm.toLowerCase();
    rows = rows.filter((entry) =>
      entry.source_text.toLowerCase().includes(lower) || entry.target_text.toLowerCase().includes(lower)
    );
  }
  rows = rows.slice(0, 60);
  if (!rows.length) {
    list.innerHTML = `<p class="empty">${language() === "zh" ? "沒有符合的關鍵詞語境。" : "No matching keyword contexts."}</p>`;
    return;
  }
  list.innerHTML = rows.map((entry) => {
    const term = state.selectedTerm || (entry.key_term || "");
    const source = compactContext(entry.source_text, term, contextSize);
    const target = compactContext(entry.target_text, term, contextSize);
    return `<article class="kwic-card">
      <div class="kwic-meta"><span>${escapeHtml(entry.source_doc)}</span><span>${escapeHtml(entry.id)}</span></div>
      <div class="kwic-line"><strong>ZH</strong> ${highlightTerm(source, term)}</div>
      <div class="kwic-line"><strong>EN</strong> ${highlightTerm(target, term)}</div>
    </article>`;
  }).join("");
}

function compactContext(text, term, length) {
  if (!term) return text.length > length * 2 ? `${text.slice(0, length * 2)}…` : text;
  const lower = text.toLowerCase();
  const index = lower.indexOf(term.toLowerCase());
  if (index < 0) return text.length > length * 2 ? `${text.slice(0, length * 2)}…` : text;
  const start = Math.max(0, index - length);
  const end = Math.min(text.length, index + term.length + length);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

function renderTable() {
  const body = document.querySelector("#corpusTable tbody");
  const rows = sortEntries(state.filtered);
  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="8" class="empty">${language() === "zh" ? "沒有符合的語料。" : "No entries match the current filters."}</td></tr>`;
    return;
  }
  body.innerHTML = rows.map((entry) => `<tr>
    <td>${escapeHtml(entry.id)}</td>
    <td>${escapeHtml(entry.year)}</td>
    <td>${escapeHtml(entry.source_doc)}</td>
    <td>${escapeHtml(categoryName(categoryKey(entry)))}</td>
    <td>${escapeHtml(entry.source_text)}</td>
    <td>${escapeHtml(entry.target_text)}</td>
    <td>${entry.source_url_en || entry.source_url_zh ? `<a href="${escapeHtml(entry.source_url_en || entry.source_url_zh)}" target="_blank" rel="noopener">Open source</a>` : "—"}</td>
    <td>${escapeHtml(entry.human_checked)}</td>
  </tr>`).join("");
}

function render() {
  renderMetrics();
  renderSankey();
  renderTreemap();
  renderHeatmap();
  renderKwic();
  renderTable();
}

function exportFilteredCsv() {
  const fields = ["id", "source_text", "target_text", "source", "category", "human_checked", "unit", "key_term", "year", "source_doc", "source_doc_zh", "source_url_zh", "source_url_en", "published_date", "section_zh", "section_en", "alignment_score", "notes"];
  const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const lines = [
    fields.join(","),
    ...state.filtered.map((entry) => fields.map((field) => escapeCsv(entry[field])).join(",")),
  ];
  const blob = new Blob(["\ufeff", lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "scio-filtered-corpus.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

function setSearchTerm(term) {
  state.selectedTerm = term;
  document.getElementById("searchInput").value = term;
  applyFilters();
  document.getElementById("kwicResults").scrollIntoView({ behavior: "smooth", block: "center" });
}

document.addEventListener("DOMContentLoaded", async () => {
  if (Array.isArray(window.CORPUS_DATA)) {
    state.entries = window.CORPUS_DATA;
  } else {
    const response = await fetch("data/corpus.json");
    state.entries = await response.json();
  }
  initializeOptions();
  readUrlState();
  applyFilters();

  ["searchInput", "categoryFilter", "yearFilter", "documentFilter", "checkedFilter"]
    .forEach((id) => document.getElementById(id).addEventListener("input", applyFilters));
  document.getElementById("contextRange").addEventListener("input", renderKwic);
  document.getElementById("exportCsv").addEventListener("click", exportFilteredCsv);
  document.getElementById("resetFilters").addEventListener("click", () => {
    ["searchInput", "categoryFilter", "yearFilter", "documentFilter", "checkedFilter"]
      .forEach((id) => { document.getElementById(id).value = ""; });
    state.selectedTerm = "";
    applyFilters();
  });

  document.getElementById("termCloud").addEventListener("click", (event) => {
    const button = event.target.closest("[data-term]");
    if (button) setSearchTerm(button.dataset.term);
  });
  document.getElementById("kwicResults").addEventListener("click", (event) => {
    const button = event.target.closest("[data-term]");
    if (button) setSearchTerm(button.dataset.term);
  });
  document.querySelectorAll("#corpusTable th").forEach((header) => {
    header.addEventListener("click", () => {
      const key = header.dataset.key;
      if (!key) return;
      if (state.sortKey === key) {
        state.sortDirection = state.sortDirection === "asc" ? "desc" : "asc";
      } else {
        state.sortKey = key;
        state.sortDirection = "asc";
      }
      renderTable();
    });
  });

  window.addEventListener("languagechange", () => {
    const currentState = {
      category: document.getElementById("categoryFilter").value,
      year: document.getElementById("yearFilter").value,
      doc: document.getElementById("documentFilter").value,
      checked: document.getElementById("checkedFilter").value,
      q: document.getElementById("searchInput").value,
    };
    initializeOptions();
    document.getElementById("categoryFilter").value = currentState.category;
    document.getElementById("yearFilter").value = currentState.year;
    document.getElementById("documentFilter").value = currentState.doc;
    document.getElementById("checkedFilter").value = currentState.checked;
    document.getElementById("searchInput").value = currentState.q;
    render();
  });
  window.addEventListener("resize", () => Object.values(state.charts).forEach((chart) => chart.resize()));
});
