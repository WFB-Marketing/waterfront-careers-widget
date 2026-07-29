import { readFile, writeFile } from "node:fs/promises";

const sourceUrl = new URL("../jobs.json", import.meta.url);
const outputUrl = new URL("../jobs-data.js", import.meta.url);
const raw = await readFile(sourceUrl, "utf8");
const jobs = JSON.parse(raw);
const output = `window.WATERFRONT_JOBS_DATA = ${JSON.stringify(jobs, null, 2)};\n`;

await writeFile(outputUrl, output, "utf8");
console.log(`Generated jobs-data.js with ${jobs.length} job${jobs.length === 1 ? "" : "s"}.`);
