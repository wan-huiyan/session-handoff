/**
 * SKILL.md is a short core; the rest of the skill lives in references/. A reference
 * file the core never names is a step nobody will run, and a name with no file is a
 * step that cannot be run. Both directions are checked.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PLUGIN = resolve(ROOT, "plugins/session-handoff");
const core = readFileSync(join(PLUGIN, "SKILL.md"), "utf-8");
const refs = readdirSync(join(PLUGIN, "references")).filter((f) => f.endsWith(".md")).sort();

describe("SKILL.md and references/", () => {
  it("there are reference files to check", () => {
    assert.ok(refs.length >= 10, `only ${refs.length} reference files found`);
  });

  it("every reference file has a row in the SKILL.md table", () => {
    const rows = core.split("\n").filter((l) => l.startsWith("|"));
    const missing = refs.filter((f) => !rows.some((r) => r.includes(`references/${f}`)));
    assert.deepEqual(missing, []);
  });

  it("every references/ or scripts/ path the skill names exists", () => {
    const docs = [core, ...refs.map((f) => readFileSync(join(PLUGIN, "references", f), "utf-8"))];
    const missing = new Set();
    for (const text of docs) {
      for (const m of text.matchAll(/(?<![\w/.-])(references\/[a-z0-9-]+\.md|scripts\/[a-z_]+\.(?:py|sh))/g)) {
        const path = m[1];
        // scripts/reverse_lint.py belongs to the doc-freshness plugin, not this one.
        if (path === "scripts/reverse_lint.py") continue;
        if (!existsSync(join(PLUGIN, path))) missing.add(path);
      }
    }
    assert.deepEqual([...missing], []);
  });
});
