# Waterfront Careers Widget

A small shared careers feed for ShoreMaster, HydroHoist, Tide Tamer, Neptune, and Waterfront Brands.

## What this solves

Maintain job cards in one file (`jobs.json`) and embed the same widget on every brand website. Each website filters the shared feed using its brand name.

Indeed remains the application destination. Opening and closing jobs on the websites is controlled by `active`, `brands`, and optional date fields in `jobs.json`.

The deployment generates `jobs-data.js` from `jobs.json`. The widget loads that file as a normal script, avoiding cross-domain JSON restrictions when it is embedded on separate brand domains.

## First-time setup

1. Create a GitHub repository named `waterfront-careers-widget`.
2. Upload all files in this folder to the repository's `main` branch.
3. In GitHub, open **Settings > Pages**.
4. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. Open the **Actions** tab and confirm the deployment completes.
6. Open the deployed GitHub Pages URL to view the demo.

The public base URL will usually look like:

```text
https://YOUR-GITHUB-ORG.github.io/waterfront-careers-widget/
```

## Website embed

Place this block on the ShoreMaster careers page:

```html
<div
  data-waterfront-jobs
  data-brand="shoremaster"
  data-heading="Join the ShoreMaster Team"
  data-intro="Explore current opportunities with ShoreMaster."
></div>

<script src="https://YOUR-GITHUB-ORG.github.io/waterfront-careers-widget/jobs-widget.js"></script>
```

Use the same script URL on every brand site. Only change `data-brand` and the page copy.

Supported brand values:

```text
shoremaster
hydrohoist
tide-tamer
neptune
waterfront
```

## Other brand examples

```html
<div data-waterfront-jobs data-brand="hydrohoist"></div>
<div data-waterfront-jobs data-brand="tide-tamer"></div>
<div data-waterfront-jobs data-brand="neptune"></div>
```

Do not place multiple copies of the script tag on the same page. One script tag can render multiple job sections.

## Add a job

Copy an existing object in `jobs.json`, update its values, and keep the ID unique.

```json
{
  "id": "unique-readable-job-id",
  "title": "Job Title",
  "brands": ["shoremaster"],
  "location": "Fergus Falls, MN",
  "employmentType": "Full-Time",
  "pay": "$18-$20/hour",
  "schedule": "Monday-Friday",
  "summary": "A short website-friendly description.",
  "applyUrl": "https://www.indeed.com/viewjob?jk=EXAMPLE",
  "active": true,
  "expiresDate": null,
  "sortOrder": 40
}
```

A shared position can appear on multiple websites:

```json
"brands": ["shoremaster", "hydrohoist", "tide-tamer", "neptune"]
```

Use `"brands": ["all"]` to show it everywhere.

## Close a job

Change:

```json
"active": true
```

to:

```json
"active": false
```

Commit the change. The validation and deployment workflow runs automatically.

## Optional automatic expiration

Set an expiration date:

```json
"expiresDate": "2026-08-31"
```

The widget hides the position after that date. The job can remain in the JSON file for historical reference.

You can also schedule a future website launch using:

```json
"publishDate": "2026-08-15"
```

## Suggested Codex prompts

```text
Add this Indeed position to jobs.json. Assign it to ShoreMaster, use a short website-friendly summary, preserve the Indeed URL, set active to true, and run npm run build.
```

```text
Close the Truck Loader position by setting active to false. Do not delete it. Run npm run build.
```

```text
Add this position to ShoreMaster and HydroHoist. Check jobs.json for duplicate IDs and run the build before committing.
```

## Local validation and build

Node.js is the only requirement.

```bash
npm run build
```

The build stops if the JSON is invalid, a required field is missing, a brand is misspelled, a URL is invalid, or an ID is duplicated. It then regenerates `jobs-data.js`.

## Custom data source

The widget normally loads `jobs-data.js` from the same directory as `jobs-widget.js`. A different JavaScript data file can be supplied when needed:

```html
<div
  data-waterfront-jobs
  data-brand="shoremaster"
  data-source="https://example.com/jobs-data.js"
></div>
```

The custom data file must assign an array to `window.WATERFRONT_JOBS_DATA`.
