import { readFile } from "node:fs/promises";

const allowedBrands = new Set([
  "all",
  "shoremaster",
  "hydrohoist",
  "tide-tamer",
  "neptune",
  "waterfront"
]);

const requiredStringFields = [
  "id",
  "title",
  "location",
  "employmentType",
  "summary",
  "applyUrl"
];

const raw = await readFile(new URL("../jobs.json", import.meta.url), "utf8");
let jobs;

try {
  jobs = JSON.parse(raw);
} catch (error) {
  console.error(`jobs.json is not valid JSON: ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(jobs)) {
  console.error("jobs.json must contain a JSON array.");
  process.exit(1);
}

const errors = [];
const ids = new Set();

for (const [index, job] of jobs.entries()) {
  const label = `Job ${index + 1}`;

  if (!job || typeof job !== "object" || Array.isArray(job)) {
    errors.push(`${label} must be an object.`);
    continue;
  }

  for (const field of requiredStringFields) {
    if (typeof job[field] !== "string" || !job[field].trim()) {
      errors.push(`${label}: ${field} is required.`);
    }
  }

  if (job.id) {
    if (ids.has(job.id)) errors.push(`${label}: duplicate id "${job.id}".`);
    ids.add(job.id);
  }

  if (!Array.isArray(job.brands) || job.brands.length === 0) {
    errors.push(`${label}: brands must contain at least one brand.`);
  } else {
    for (const brand of job.brands) {
      if (!allowedBrands.has(brand)) {
        errors.push(`${label}: unsupported brand "${brand}".`);
      }
    }
  }

  if (typeof job.active !== "boolean") {
    errors.push(`${label}: active must be true or false.`);
  }

  try {
    const applyUrl = new URL(job.applyUrl);
    if (applyUrl.protocol !== "https:") {
      errors.push(`${label}: applyUrl must use https.`);
    }
  } catch {
    errors.push(`${label}: applyUrl is not a valid URL.`);
  }

  for (const dateField of ["publishDate", "expiresDate"]) {
    const value = job[dateField];
    if (value !== undefined && value !== null && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      errors.push(`${label}: ${dateField} must be YYYY-MM-DD or null.`);
    }
  }

  if (job.sortOrder !== undefined && !Number.isFinite(job.sortOrder)) {
    errors.push(`${label}: sortOrder must be a number.`);
  }
}

if (errors.length) {
  console.error("Job feed validation failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Validated ${jobs.length} job${jobs.length === 1 ? "" : "s"}.`);
