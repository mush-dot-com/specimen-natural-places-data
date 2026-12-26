import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";

import { NATURAL_PLACES_DATA_VERSION } from "../src/index.js";
import {
  countNaturalPlacesFile,
  readNaturalCounts,
  readNaturalPlacesManifest,
  streamNaturalPlaces,
} from "../src-node/index.js";

describe("specimen-natural-places-data tests", () => {
  it("streams natural-places-addon.tsv.gz matching natural-counts.json and manifest with zero coordinates", async () => {
    assert.equal(NATURAL_PLACES_DATA_VERSION, "world-names-addon-v2");
    const expected = readNaturalCounts();
    const manifest = readNaturalPlacesManifest();
    assert.equal(manifest.mode, "addon");
    assert.equal(manifest.coordinatesIncluded, false);
    assert.equal(manifest.boundariesIncluded, false);

    const actual = await countNaturalPlacesFile();
    assert.equal(actual.newPlaceRows, expected.new_place_rows);
    assert.equal(actual.distinctCountryCodes, expected.distinct_upstream_code_values);
    assert.equal(actual.featureCodes, expected.feature_codes);
    assert.equal(/\b(lat|lon|latitude|longitude)\b/i.test(actual.header), false);
  });

  it("supports filtered streaming reads without loading all 388k rows", async () => {
    const collected: string[] = [];
    const summary = await streamNaturalPlaces({
      countryCodes: ["JP"],
      featureCodes: ["MT"],
      maxRows: 5,
      onRecord: (rec) => {
        assert.equal(rec.countryCode, "JP");
        assert.equal(rec.featureCode, "MT");
        collected.push(rec.geonamesId);
      },
    });
    assert.equal(collected.length, 5);
    assert.equal(summary.matchedRows, 5);
    assert.ok(summary.scannedRows < 388_068);
  });

  it("issue #1: includes linked quickstart and ensures all relative README links are packaged", () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8")) as {
      files?: string[];
    };
    const patterns = pkg.files ?? [];
    assert.equal(patterns.includes("examples/quickstart.mjs"), true, "package.json files must include examples/quickstart.mjs");
    assert.equal(patterns.includes("examples"), false, "do not broaden package.json files to the whole examples directory");
    assert.equal(existsSync(resolve(process.cwd(), "examples/quickstart.mjs")), true);

    const isPackaged = (relPath: string): boolean => {
      const normalized = relPath.replace(/^\.\//, "");
      if (["LICENSE", "README.md", "package.json"].includes(normalized)) return true;
      return patterns.some((pat) => {
        const clean = pat.replace(/^\.\//, "").replace(/\/$/, "");
        if (clean === normalized) return true;
        if (clean.includes("*")) {
          const escaped = clean.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*");
          return new RegExp(`^${escaped}$`).test(normalized);
        }
        return normalized.startsWith(`${clean}/`);
      });
    };

    const broken: string[] = [];
    for (const readme of ["README.md", "README.ja.md"]) {
      const full = resolve(process.cwd(), readme);
      if (!existsSync(full)) continue;
      const text = readFileSync(full, "utf8");
      for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
        const rawTarget = (match[1] ?? "").trim();
        if (!rawTarget || /^(?:https?:|mailto:|#)/i.test(rawTarget)) continue;
        const target = rawTarget.split("#")[0] ?? "";
        if (!target) continue;
        if (!existsSync(resolve(process.cwd(), target)) || !isPackaged(target)) {
          broken.push(`${readme} -> ${target}`);
        }
      }
    }
    assert.deepEqual(broken, [], `Unpackaged or missing README link targets: ${broken.join(", ")}`);
  });
});
