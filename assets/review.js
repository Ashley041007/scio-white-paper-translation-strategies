const reviewStorageKey = "scio-corpus-review-v1";
const reviews = JSON.parse(localStorage.getItem(reviewStorageKey) || "{}");

const categoryOptions = [
  ["", "Select category"],
  ["literal_translation", "Literal translation"],
  ["free_translation", "Free translation"],
  ["cultural_substitution", "Cultural substitution"],
  ["omission", "Omission"],
];

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function saveReviews() {
  localStorage.setItem(reviewStorageKey, JSON.stringify(reviews));
  const checked = window.AUDIT_DATA.filter((entry) => reviews[entry.id]?.human_checked).length;
  document.getElementById("reviewProgress").textContent = `${checked} / ${window.AUDIT_DATA.length} checked`;
}

function categorySelect(id, value) {
  return `<select data-field="category" data-id="${escapeHtml(id)}">${categoryOptions
    .map(([key, label]) => `<option value="${key}" ${value === key ? "selected" : ""}>${label}</option>`)
    .join("")}</select>`;
}

function renderReview() {
  document.getElementById("reviewList").innerHTML = window.AUDIT_DATA.map((entry, index) => {
    const saved = reviews[entry.id] || {};
    const initialAlignment = saved.alignment_ok || entry.proposed_alignment || "";
    const initialCategory = saved.category || entry.proposed_category || "";
    const initialChecked = saved.human_checked ?? (entry.human_checked === "yes");
    return `<article class="review-card" id="${escapeHtml(entry.id)}">
      <h2>${index + 1}. ${escapeHtml(entry.id)}</h2>
      <p class="caption">${escapeHtml(entry.source_doc)} · ${escapeHtml(entry.year)}</p>
      <div class="review-pair">
        <div><strong>Chinese source</strong><p>${escapeHtml(entry.source_text)}</p></div>
        <div><strong>Official English</strong><p>${escapeHtml(entry.target_text)}</p></div>
      </div>
      <p class="caption">
        ${entry.source_url_zh ? `<a href="${escapeHtml(entry.source_url_zh)}" target="_blank" rel="noopener">Chinese official source</a>` : ""}
        ${entry.source_url_zh && entry.source_url_en ? " · " : ""}
        ${entry.source_url_en ? `<a href="${escapeHtml(entry.source_url_en)}" target="_blank" rel="noopener">English official source</a>` : ""}
      </p>
      <div class="review-fields">
        <label>Sentence alignment
          <select data-field="alignment_ok" data-id="${escapeHtml(entry.id)}">
            <option value="">Select</option>
            <option value="yes" ${initialAlignment === "yes" ? "selected" : ""}>Correct</option>
            <option value="no" ${initialAlignment === "no" ? "selected" : ""}>Incorrect</option>
          </select>
        </label>
        <label>Category ${categorySelect(entry.id, initialCategory)}</label>
        <label>Correction or note
          <textarea data-field="correction" data-id="${escapeHtml(entry.id)}" rows="2">${escapeHtml(saved.correction || "")}</textarea>
        </label>
      </div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:14px;font-weight:700">
        <input type="checkbox" data-field="human_checked" data-id="${escapeHtml(entry.id)}" ${initialChecked ? "checked" : ""}>
        I personally checked this entry against the official source
      </label>
    </article>`;
  }).join("");
  saveReviews();
}

function collectRows() {
  return window.AUDIT_DATA.map((entry) => ({
    ...entry,
    ...(reviews[entry.id] || {}),
  }));
}

function download(name, content, type) {
  const blob = new Blob([content], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

function exportCsv() {
  const rows = collectRows();
  const fields = Object.keys(rows[0]);
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const content = [
    fields.join(","),
    ...rows.map((row) => fields.map((field) => escape(row[field])).join(",")),
  ].join("\n");
  download("scio-review-50.csv", `\ufeff${content}`, "text/csv;charset=utf-8");
}

document.addEventListener("DOMContentLoaded", () => {
  window.AUDIT_DATA.forEach((entry) => {
    reviews[entry.id] = reviews[entry.id] || {};
    if (!reviews[entry.id].category) {
      reviews[entry.id].category = entry.proposed_category || "";
    }
    if (!reviews[entry.id].alignment_ok) {
      reviews[entry.id].alignment_ok = entry.proposed_alignment || "";
    }
    if (reviews[entry.id].human_checked === undefined) {
      reviews[entry.id].human_checked = entry.human_checked === "yes";
    }
  });
  renderReview();
  document.getElementById("reviewList").addEventListener("input", (event) => {
    const target = event.target;
    const id = target.dataset.id;
    const field = target.dataset.field;
    if (!id || !field) return;
    reviews[id] = reviews[id] || {};
    reviews[id][field] = field === "human_checked" ? target.checked : target.value;
    saveReviews();
  });
  document.getElementById("exportReviewCsv").addEventListener("click", exportCsv);
  document.getElementById("exportReviewJson").addEventListener("click", () => {
    download(
      "scio-review-50.json",
      JSON.stringify(collectRows(), null, 2),
      "application/json;charset=utf-8",
    );
  });
});
