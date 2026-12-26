// The people who would like a printed deck, in one SQLite file.

import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";

export const openList = (file, { mustExist = false } = {}) => {
  if (mustExist && !existsSync(file)) throw new Error(`There is no list at ${file}`);
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  chmodSync(file, 0o600);
  // 32 MB at most, so that a flood cannot fill the disk. What is deleted is overwritten.
  db.exec(`
    PRAGMA busy_timeout = 3000;
    PRAGMA max_page_count = 8192;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS printed (
      id              INTEGER PRIMARY KEY,
      email           TEXT NOT NULL UNIQUE,
      lang            TEXT NOT NULL CHECK (lang IN ('en', 'es')),
      consent_at      TEXT NOT NULL,
      consent_version TEXT NOT NULL
    ) STRICT;
  `);
  return {
    /** A known address changes nothing: the first consent stays. */
    add: ({ email, lang, consentAt, consentVersion }) =>
      db
        .prepare("INSERT INTO printed (email, lang, consent_at, consent_version) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING")
        .run(email, lang, consentAt, consentVersion),
    all: () => db.prepare("SELECT email, lang, consent_at, consent_version FROM printed ORDER BY id").all(),
    remove: (email) => Number(db.prepare("DELETE FROM printed WHERE email = ?").run(email).changes),
    works: () => void db.prepare("SELECT 1 FROM printed LIMIT 1").get(),
    /** The whole file, even while people are joining. */
    copy: () => {
      const folder = mkdtempSync(join(tmpdir(), "printed-"));
      try {
        db.prepare("VACUUM INTO ?").run(join(folder, "copy.db"));
        return readFileSync(join(folder, "copy.db"));
      } finally {
        rmSync(folder, { recursive: true, force: true });
      }
    },
    close: () => db.close(),
  };
};
