import { createReadStream, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { createGunzip } from "node:zlib";

import type {
  NaturalCounts,
  NaturalPlaceRow,
  NaturalPlacesManifest,
} from "../src/index.js";

const MODULE_DIR = dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_DIR = resolve(MODULE_DIR, "..", "..", "data");

export function getNaturalPlacesDataDir(): string {
  return DEFAULT_DATA_DIR;
}

export function getNaturalPlacesFilePath(): string {
  return join(DEFAULT_DATA_DIR, "natural-places-addon.tsv.gz");
}

export function getNaturalCoverageFilePath(): string {
  return join(DEFAULT_DATA_DIR, "natural-places-coverage.tsv");
}

export function readNaturalCounts(): NaturalCounts {
  return JSON.parse(
    readFileSync(join(DEFAULT_DATA_DIR, "natural-counts.json"), "utf8"),
  ) as NaturalCounts;
}

export function readNaturalPlacesManifest(): NaturalPlacesManifest {
  return JSON.parse(
    readFileSync(join(DEFAULT_DATA_DIR, "manifest.json"), "utf8"),
  ) as NaturalPlacesManifest;
}

export type StreamNaturalPlacesOptions = Readonly<{
  dirPath?: string;
  fileName?: string;
  countryCodes?: readonly string[];
  featureCodes?: readonly string[];
  maxRows?: number;
  onRecord: (record: NaturalPlaceRow) => void;
}>;

/**
 * Memory-bounded streaming reader filtered by countryCodes and/or featureCodes.
 * Avoids buffering all 388,068 rows when only a subset is needed.
 */
export async function streamNaturalPlaces(
  options: StreamNaturalPlacesOptions,
): Promise<Readonly<{ scannedRows: number; matchedRows: number }>> {
  const dirPath = options.dirPath ?? DEFAULT_DATA_DIR;
  const fileName = options.fileName ?? "natural-places-addon.tsv.gz";
  const countrySet =
    options.countryCodes && options.countryCodes.length > 0
      ? new Set(options.countryCodes.map((c) => c.trim().toUpperCase()))
      : null;
  const featureSet =
    options.featureCodes && options.featureCodes.length > 0
      ? new Set(options.featureCodes.map((f) => f.trim().toUpperCase()))
      : null;

  const rl = createInterface({
    input: createReadStream(join(dirPath, fileName)).pipe(createGunzip()),
    crlfDelay: Infinity,
  });

  let isHeader = true;
  let scannedRows = 0;
  let matchedRows = 0;

  for await (const line of rl) {
    if (line.length === 0) continue;
    if (isHeader) {
      isHeader = false;
      continue;
    }
    scannedRows += 1;
    const cols = line.split("\t");
    const featureCode = (cols[4] ?? "").trim().toUpperCase();
    const countryCode = (cols[5] ?? "").trim().toUpperCase();
    if (countrySet && !countrySet.has(countryCode)) continue;
    if (featureSet && !featureSet.has(featureCode)) continue;

    options.onRecord({
      geonamesId: cols[0] ?? "",
      name: cols[1] ?? "",
      asciiSearchName: cols[2] ?? "",
      featureClass: cols[3] ?? "",
      featureCode,
      countryCode,
      admin1CodeUpstream: cols[6] ?? "",
      admin2CodeUpstream: cols[7] ?? "",
      admin3CodeUpstream: cols[8] ?? "",
      admin4CodeUpstream: cols[9] ?? "",
      upstreamModified: cols[10] ?? "",
    });
    matchedRows += 1;
    if (options.maxRows !== undefined && matchedRows >= options.maxRows) {
      break;
    }
  }

  return Object.freeze({ scannedRows, matchedRows });
}

export async function countNaturalPlacesFile(
  dirPath: string = DEFAULT_DATA_DIR,
): Promise<Readonly<{ newPlaceRows: number; distinctCountryCodes: number; featureCodes: number; header: string }>> {
  const filePath = join(dirPath, "natural-places-addon.tsv.gz");
  const rl = createInterface({
    input: createReadStream(filePath).pipe(createGunzip()),
    crlfDelay: Infinity,
  });

  let header = "";
  let newPlaceRows = 0;
  const countries = new Set<string>();
  const featureCodes = new Set<string>();

  for await (const line of rl) {
    if (line.length === 0) continue;
    if (!header) {
      header = line;
      continue;
    }
    const cols = line.split("\t");
    newPlaceRows += 1;
    featureCodes.add(cols[4] ?? "");
    const cc = (cols[5] ?? "").trim().toUpperCase();
    if (cc.length > 0) countries.add(cc);
  }

  return Object.freeze({
    newPlaceRows,
    distinctCountryCodes: countries.size,
    featureCodes: featureCodes.size,
    header,
  });
}
