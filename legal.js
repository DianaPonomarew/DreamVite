(() => {
  const builderLanguage = localStorage.getItem("wedding-invitation-builder-language");
  const initialLanguage = builderLanguage
    ? (builderLanguage === "de" ? "de" : "en")
    : (navigator.language?.toLowerCase().startsWith("de") ? "de" : "en");

  function setLanguage(language) {
    const selected = language === "de" ? "de" : "en";
    document.documentElement.lang = selected;
    document.querySelectorAll("[data-legal-copy]").forEach((section) => {
      section.hidden = section.dataset.legalCopy !== selected;
    });
    document.querySelectorAll("[data-legal-lang]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.legalLang === selected));
    });
    const title = document.body.dataset[`title${selected === "de" ? "De" : "En"}`];
    if (title) document.title = title;
  }

  document.querySelectorAll("[data-legal-lang]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.legalLang));
  });
  setLanguage(initialLanguage);
})();
