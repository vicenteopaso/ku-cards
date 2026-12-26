// The list of people who would like a printed deck.
//
// The server in server/ takes the entries. In the private page on claude.ai they go to the
// page's own database, which only its owner can read. Where there is neither, the form says
// that nothing was saved.
{
  const VERSION = "2026-12-26"; // of the text beside the box. Change it when that text changes
  const WAIT = 10_000;
  const lang = document.documentElement.lang === "es" ? "es" : "en";
  const T = {
    en: {
      missing: "Enter your email address.",
      invalid: "Check the address. It should look like name@example.com.",
      agree: "Tick the box so that you can be contacted.",
      sending: "Joining the list…",
      yes: ["You are on the list", "This is not an order, and nothing is promised. If a printed deck can be ordered, the plan is to write to you."],
      no: ["You could not be added", "The list could not be reached. What you typed is still here, so you can try again."],
      none: ["Nothing was saved", "The address is valid, but the list is not open here yet, so you are not on it."],
    },
    es: {
      missing: "Escribe tu correo electrónico.",
      invalid: "Revisa la dirección. Debe tener la forma nombre@ejemplo.com.",
      agree: "Marca la casilla para que se te pueda escribir.",
      sending: "Añadiendo tu correo…",
      yes: ["Ya estás en la lista", "Esto no es un pedido y no se promete nada. Si llega a poder pedirse un mazo impreso, la idea es escribirte."],
      no: ["No se pudo añadir tu correo", "No se pudo contactar con la lista. Lo que escribiste sigue aquí, así que puedes intentarlo de nuevo."],
      none: ["No se guardó nada", "La dirección es válida, pero la lista todavía no está abierta aquí, así que no estás en ella."],
    },
  }[lang];

  const form = document.getElementById("printed-form");
  const said = document.getElementById("printed-said");
  const { email, agree, website } = form.elements;
  const button = form.querySelector("button");
  let busy = false;

  const inTime = (promise) =>
    Promise.race([promise, new Promise((_, fail) => setTimeout(() => fail(new Error("timeout")), WAIT))]);

  /** The database of the private page, or null everywhere else. */
  const open = window.claude?.use ? inTime(window.claude.use("db")).catch(() => null) : Promise.resolve(null);

  /** The same address always gets the same place, so nobody is on the list twice. */
  const place = async (address) => {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(address));
    return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
  };

  /** To the server that sent the page. A plain host of files has nothing at this address. */
  const send = async (address) => {
    try {
      const answer = await inTime(
        fetch("api/printed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: address, lang, agree: true, version: VERSION }),
        }),
      );
      if ([404, 405, 501].includes(answer.status)) return "none";
      return answer.ok && (await answer.json()).ok === true ? "yes" : "no";
    } catch {
      return "no";
    }
  };

  const save = async (address) => {
    const db = await open;
    if (!db) return send(address);
    try {
      const entry = db.doc(`printed/${await place(address)}`);
      if (!(await inTime(entry.get())).exists)
        await inTime(entry.set({ email: address, lang, consentAt: new Date().toISOString(), consentVersion: VERSION }));
      return "yes";
    } catch {
      return "no";
    }
  };

  const mark = (field, text) => {
    document.getElementById(`${field.id}-bad`).textContent = text;
    if (text) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  };

  const tell = ([title, text]) => {
    const head = document.createElement("h3");
    const body = document.createElement("p");
    head.textContent = title;
    body.textContent = text;
    said.replaceChildren(head, body);
    said.focus();
  };

  const check = () => {
    const address = email.value.trim().toLowerCase();
    const looksRight = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(address) && address.length <= 254;
    mark(email, address ? (looksRight ? "" : T.invalid) : T.missing);
    mark(agree, agree.checked ? "" : T.agree);
    const wrong = form.querySelector("[aria-invalid]");
    wrong?.focus();
    return wrong ? null : address;
  };

  for (const field of [email, agree]) field.addEventListener("input", () => mark(field, ""));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    said.replaceChildren();
    const address = check();
    if (!address) return;
    busy = true;
    button.setAttribute("aria-disabled", "true");
    const label = button.textContent;
    button.textContent = T.sending;
    // Only a robot fills the field that nobody can see. It gets the usual answer.
    const result = website.value ? "yes" : await save(address);
    busy = false;
    button.removeAttribute("aria-disabled");
    button.textContent = label;
    if (result === "yes") form.hidden = true;
    tell(T[result]);
  });
}
