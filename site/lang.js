// English or Spanish: the first of the two in the system's list, unless the visitor chose the other.
// Runs in <head>, before anything is drawn. The other language is a page of its own.
{
  const KEY = "ku-cards:lang";
  const root = document.documentElement;
  const system = () =>
    navigator.languages.map((tag) => tag.slice(0, 2).toLowerCase()).find((tag) => tag === "en" || tag === "es") ?? "en";
  const page = (lang) => document.querySelector(`link[rel=alternate][hreflang=${lang}]`).href;
  const chosen = () => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) return saved;
    } catch {}
    // Where storage is blocked, the choice travels in the address.
    return new URLSearchParams(location.search).get("lang");
  };
  const follow = () => {
    const choice = chosen();
    const want = choice === "en" || choice === "es" ? choice : system();
    if (want === root.lang) return;
    root.style.visibility = "hidden";
    setTimeout(() => root.style.removeProperty("visibility"), 1500); // should the other page not open
    location.replace(page(want) + location.hash);
  };
  follow();
  addEventListener("languagechange", follow);
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-lang]");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const { lang } = link.dataset;
    let extra = "";
    try {
      // Choosing the language of the system means following it again.
      if (lang === system()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, lang);
    } catch {
      extra = `?lang=${lang}`;
    }
    if (lang !== root.lang) location.href = page(lang) + extra + location.hash;
  });
}
