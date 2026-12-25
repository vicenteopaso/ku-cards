// Light, dark, or whatever the system says. Runs in <head>, before anything is drawn.
{
  const KEY = "ku-cards:theme";
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  let choice = "system";
  try {
    choice = localStorage.getItem(KEY) ?? "system";
  } catch {}
  const apply = () => {
    // data-theme is set by the viewer on claude.ai, and by nobody elsewhere.
    const now = root.dataset.theme || (system.matches ? "dark" : "light");
    root.dataset.shown = choice === "system" ? now : choice;
  };
  apply();
  system.addEventListener("change", apply);
  new MutationObserver(apply).observe(root, { attributeFilter: ["data-theme"] });
  addEventListener("DOMContentLoaded", () => {
    const now = document.querySelector(`.theme [value="${choice}"]`) ?? document.querySelector(".theme input");
    now.checked = true;
    document.querySelector(".theme").addEventListener("change", (e) => {
      choice = e.target.value;
      try {
        if (choice === "system") localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, choice);
      } catch {}
      apply();
    });
  });
}
