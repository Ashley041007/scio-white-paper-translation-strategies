(function () {
  const storageKey = "scio-corpus-language";
  const initial = localStorage.getItem(storageKey) || "en";

  function setLanguage(language) {
    const isZh = language === "zh";
    document.documentElement.lang = isZh ? "zh-Hant" : "en";
    document.body.classList.toggle("lang-zh", isZh);
    document.querySelectorAll("[data-en][data-zh]").forEach((element) => {
      const value = isZh ? element.dataset.zh : element.dataset.en;
      if (value) element.textContent = value;
    });
    document.querySelectorAll("[data-placeholder-en][data-placeholder-zh]").forEach((element) => {
      element.placeholder = isZh ? element.dataset.placeholderZh : element.dataset.placeholderEn;
    });
    const button = document.getElementById("languageSwitch");
    if (button) button.textContent = isZh ? "English" : "繁體中文";
    localStorage.setItem(storageKey, language);
    window.dispatchEvent(new CustomEvent("languagechange", { detail: { language } }));
  }

  document.addEventListener("DOMContentLoaded", () => {
    setLanguage(initial);
    const button = document.getElementById("languageSwitch");
    if (button) {
      button.addEventListener("click", () => {
        const next = document.body.classList.contains("lang-zh") ? "en" : "zh";
        setLanguage(next);
      });
    }
  });

  window.siteLanguage = () => (document.body.classList.contains("lang-zh") ? "zh" : "en");
})();
