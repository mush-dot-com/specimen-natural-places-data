import { readNaturalCounts } from "specimen-natural-places-data/node";
const counts = readNaturalCounts();
console.log(counts.new_place_rows, counts.feature_codes);
