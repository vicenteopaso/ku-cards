// Works on the list:
//
//   node server/cli.mjs export                     prints a CSV file
//   node server/cli.mjs remove name@example.com    deletes one person, for when they ask
//   node server/cli.mjs backup                     prints the database, to encrypt it on the way

import { openList } from "./list.mjs";

/** A spreadsheet must not run a cell as a formula. */
const cell = (value) => `"${String(value).replace(/^(?=[=+\-@\t\r])/, "'").replaceAll('"', '""')}"`;

const [task, email = ""] = process.argv.slice(2);
if (!["export", "remove", "backup"].includes(task) || (task === "remove" && !email)) {
  console.error("Usage: node server/cli.mjs export | remove name@example.com | backup");
  process.exit(1);
}
const list = openList(process.env.DB_PATH ?? "data/printed.db", { mustExist: true });
if (task === "export") {
  const names = ["email", "lang", "consent_at", "consent_version"];
  console.log([names, ...list.all().map((row) => names.map((n) => row[n]))].map((row) => row.map(cell).join(",")).join("\r\n"));
}
if (task === "remove") console.log(list.remove(email.trim().toLowerCase()) ? "Deleted. Exports and backups still have it." : "That address is not on the list.");
if (task === "backup") process.stdout.write(list.copy());
list.close();
