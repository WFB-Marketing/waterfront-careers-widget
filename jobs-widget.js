(function () {
  "use strict";

  const scriptElement = document.currentScript;
  const scriptUrl = scriptElement && scriptElement.src
    ? new URL(scriptElement.src, window.location.href)
    : new URL("jobs-widget.js", window.location.href);
  const defaultBaseUrl = new URL("./", scriptUrl);
  let sharedDataPromise = null;

  const BRAND_THEMES = {
    shoremaster: {
      primary: "#123b5d",
      primaryDark: "#0b2941",
      accent: "#e87722",
      tint: "#edf4f8"
    },
    hydrohoist: {
      primary: "#163f67",
      primaryDark: "#0d2b48",
      accent: "#f28c28",
      tint: "#eef4f8"
    },
    "tide-tamer": {
      primary: "#005685",
      primaryDark: "#003d60",
      accent: "#8a9ca8",
      tint: "#eef5f8"
    },
    neptune: {
      primary: "#113b5c",
      primaryDark: "#08283f",
      accent: "#2f8fa3",
      tint: "#edf6f7"
    },
    waterfront: {
      primary: "#173d5b",
      primaryDark: "#0d2a40",
      accent: "#4f849f",
      tint: "#eef4f7"
    }
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizeBrand(value) {
    return String(value || "waterfront")
      .trim()
      .toLowerCase()
      .replaceAll("_", "-")
      .replaceAll(" ", "-");
  }

  function isSafeApplyUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:";
    } catch {
      return false;
    }
  }

  function isJobVisible(job, brand, today) {
    if (!job || job.active !== true) return false;

    const brands = Array.isArray(job.brands)
      ? job.brands.map(normalizeBrand)
      : [];

    if (!brands.includes(brand) && !brands.includes("all")) return false;
    if (job.publishDate && job.publishDate > today) return false;
    if (job.expiresDate && job.expiresDate < today) return false;

    return isSafeApplyUrl(job.applyUrl);
  }

  function createTag(text) {
    if (!text) return "";
    return `<span class="wf-job-card__tag">${escapeHtml(text)}</span>`;
  }

  function createCard(job) {
    const tags = [
      job.location,
      job.employmentType,
      job.pay,
      job.schedule
    ].filter(Boolean).map(createTag).join("");

    return `
      <article class="wf-job-card">
        <div class="wf-job-card__accent" aria-hidden="true"></div>
        <div class="wf-job-card__content">
          <h3 class="wf-job-card__title">${escapeHtml(job.title)}</h3>
          <div class="wf-job-card__details" aria-label="Position details">${tags}</div>
          <p class="wf-job-card__summary">${escapeHtml(job.summary)}</p>
          <div class="wf-job-card__action">
            <a
              class="wf-job-card__button"
              href="${escapeHtml(job.applyUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View the ${escapeHtml(job.title)} position and apply"
            >View Position &amp; Apply</a>
          </div>
        </div>
      </article>`;
  }

  function applyTheme(root, brand) {
    const theme = BRAND_THEMES[brand] || BRAND_THEMES.waterfront;
    root.style.setProperty("--wf-primary", theme.primary);
    root.style.setProperty("--wf-primary-dark", theme.primaryDark);
    root.style.setProperty("--wf-accent", theme.accent);
    root.style.setProperty("--wf-tint", theme.tint);
  }

  function loadJobData(customSource) {
    if (Array.isArray(window.WATERFRONT_JOBS_DATA)) {
      return Promise.resolve(window.WATERFRONT_JOBS_DATA);
    }

    if (sharedDataPromise && !customSource) return sharedDataPromise;

    const dataUrl = customSource
      ? new URL(customSource, window.location.href)
      : new URL("jobs-data.js", defaultBaseUrl);

    // Jobs are a tiny public file, so cache-busting keeps closures visible quickly.
    dataUrl.searchParams.set("v", String(Date.now()));

    const promise = new Promise((resolve, reject) => {
      const dataScript = document.createElement("script");
      dataScript.src = dataUrl.href;
      dataScript.async = true;
      dataScript.onload = () => {
        if (Array.isArray(window.WATERFRONT_JOBS_DATA)) {
          resolve(window.WATERFRONT_JOBS_DATA);
        } else {
          reject(new Error("The job data file did not provide an array."));
        }
      };
      dataScript.onerror = () => reject(new Error("The job data file could not be loaded."));
      document.head.appendChild(dataScript);
    });

    if (!customSource) sharedDataPromise = promise;
    return promise;
  }

  async function renderWidget(root) {
    const brand = normalizeBrand(root.dataset.brand);
    const heading = root.dataset.heading || "Current Opportunities";
    const intro = root.dataset.intro || "Explore current opportunities and apply through Indeed.";
    const emptyMessage = root.dataset.emptyMessage || "There are no current openings at this time. Please check back soon.";

    applyTheme(root, brand);
    root.classList.add("wf-jobs");
    root.setAttribute("aria-live", "polite");
    root.innerHTML = '<p class="wf-jobs__status">Loading current opportunities...</p>';

    try {
      const jobs = await loadJobData(root.dataset.source);
      const today = new Date().toISOString().slice(0, 10);
      const visibleJobs = jobs
        .filter((job) => isJobVisible(job, brand, today))
        .sort((a, b) => {
          const orderDifference = (a.sortOrder || 999) - (b.sortOrder || 999);
          return orderDifference || String(a.title).localeCompare(String(b.title));
        });

      const cards = visibleJobs.map(createCard).join("");
      const content = visibleJobs.length
        ? `<div class="wf-jobs__grid">${cards}</div>`
        : `<p class="wf-jobs__empty">${escapeHtml(emptyMessage)}</p>`;

      root.innerHTML = `
        <div class="wf-jobs__header">
          <h2 class="wf-jobs__heading">${escapeHtml(heading)}</h2>
          <p class="wf-jobs__intro">${escapeHtml(intro)}</p>
        </div>
        ${content}`;
    } catch (error) {
      console.error("Waterfront Careers Widget:", error);
      root.innerHTML = `
        <p class="wf-jobs__error">
          Current openings could not be loaded. Please visit our Indeed page or try again later.
        </p>`;
    }
  }

  function initialize() {
    const roots = document.querySelectorAll("[data-waterfront-jobs]");
    roots.forEach(renderWidget);
  }

  const stylesheetUrl = new URL("jobs-widget.css", defaultBaseUrl);
  if (!document.querySelector(`link[data-waterfront-jobs-css="${stylesheetUrl.href}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = stylesheetUrl.href;
    link.dataset.waterfrontJobsCss = stylesheetUrl.href;
    document.head.appendChild(link);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
