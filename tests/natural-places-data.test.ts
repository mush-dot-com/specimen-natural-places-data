import assert from "node:assert/strict";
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
});
