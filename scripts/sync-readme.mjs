#!/usr/bin/env node
/**
 * Synchronizes profile/README.md project tables from catalog/projects.json
 * and live GitHub repository metadata / latest release tags.
 *
 * Zero external dependencies. Requires Node.js >= 20.
 *
 * Usage:
 *   node scripts/sync-readme.mjs
 *   node scripts/sync-readme.mjs --check
 */

import { appendFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CATALOG_PATH = path.join(ROOT, "catalog", "projects.json");
const README_PATH = path.join(ROOT, "profile", "README.md");

const BEGIN_MARKER = "<!-- BEGIN:AUTO-GENERATED-CATALOG -->";
const END_MARKER = "<!-- END:AUTO-GENERATED-CATALOG -->";
const API_BASE = "https://api.github.com";
const CONCURRENCY = 6;

const checkOnly = process.argv.includes("--check");
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";

function buildHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "KerkenezDev-Catalog-Sync",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchJson(url, { allow404 = false } = {}) {
  const res = await fetch(url, { headers: buildHeaders() });
  if (allow404 && res.status === 404) {
    return null;
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`GitHub API ${res.status} for ${url}: ${body.slice(0, 300)}`);
  }
  return {
    data: await res.json(),
    link: res.headers.get("link") || "",
  };
}

function getNextPageUrl(linkHeader) {
  if (!linkHeader) return null;
  const match = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
  return match ? match[1] : null;
}

async function fetchAllPublicRepos(org) {
  const repos = [];
  let url = `${API_BASE}/orgs/${encodeURIComponent(org)}/repos?per_page=100&type=public`;
  while (url) {
    const res = await fetchJson(url);
    repos.push(...res.data);
    url = getNextPageUrl(res.link);
  }
  return repos;
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

const INSTALL_OVERRIDE_KEYS = new Set([
  "supported",
  "packageType",
  "asset",
  "executable",
  "shortcutName",
  "defaultDirName",
  "uninstallKey",
  "processNames",
  "requiresDotNet",
  "requiresElevation",
  "minWindowsBuild",
  "cli",
  "recommendations",
]);

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}

function validateInstallOverride(repo, install) {
  if (!isPlainObject(install)) {
    throw new Error(`Invalid install override for repo "${repo}": must be an object.`);
  }

  for (const key of Object.keys(install)) {
    if (!INSTALL_OVERRIDE_KEYS.has(key)) {
      throw new Error(`Unknown install override key "${key}" for repo "${repo}".`);
    }
  }

  if (install.supported !== undefined && typeof install.supported !== "boolean") {
    throw new Error(`install.supported for repo "${repo}" must be a boolean.`);
  }
  if (
    install.packageType !== undefined &&
    install.packageType !== null &&
    install.packageType !== "exe" &&
    install.packageType !== "zip"
  ) {
    throw new Error(`install.packageType for repo "${repo}" must be "exe", "zip", or null.`);
  }
  if (install.asset !== undefined && install.asset !== null && !isNonEmptyString(install.asset)) {
    throw new Error(`install.asset for repo "${repo}" must be a non-empty string or null.`);
  }
  for (const strKey of ["executable", "shortcutName", "defaultDirName", "uninstallKey"]) {
    if (install[strKey] !== undefined && !isNonEmptyString(install[strKey])) {
      throw new Error(`install.${strKey} for repo "${repo}" must be a non-empty string.`);
    }
  }
  if (install.processNames !== undefined) {
    if (
      !Array.isArray(install.processNames) ||
      install.processNames.length === 0 ||
      !install.processNames.every(isNonEmptyString) ||
      new Set(install.processNames).size !== install.processNames.length
    ) {
      throw new Error(
        `install.processNames for repo "${repo}" must be a non-empty array of unique non-empty strings.`
      );
    }
  }
  if (
    install.requiresDotNet !== undefined &&
    install.requiresDotNet !== null &&
    !isNonEmptyString(install.requiresDotNet)
  ) {
    throw new Error(
      `install.requiresDotNet for repo "${repo}" must be a non-empty string or null.`
    );
  }
  if (install.requiresElevation !== undefined && typeof install.requiresElevation !== "boolean") {
    throw new Error(`install.requiresElevation for repo "${repo}" must be a boolean.`);
  }
  if (
    install.minWindowsBuild !== undefined &&
    install.minWindowsBuild !== null &&
    (!Number.isInteger(install.minWindowsBuild) || install.minWindowsBuild < 1)
  ) {
    throw new Error(
      `install.minWindowsBuild for repo "${repo}" must be a positive integer or null.`
    );
  }
  if (install.cli !== undefined && install.cli !== null) {
    if (!isPlainObject(install.cli)) {
      throw new Error(`install.cli for repo "${repo}" must be an object or null.`);
    }
    const cliAllowed = new Set(["asset", "executable", "label"]);
    for (const key of Object.keys(install.cli)) {
      if (!cliAllowed.has(key)) {
        throw new Error(`Unknown install.cli key "${key}" for repo "${repo}".`);
      }
    }
    for (const reqKey of ["asset", "executable", "label"]) {
      if (!isNonEmptyString(install.cli[reqKey])) {
        throw new Error(`install.cli.${reqKey} for repo "${repo}" must be a non-empty string.`);
      }
    }
  }
  if (install.recommendations !== undefined) {
    if (
      !Array.isArray(install.recommendations) ||
      !install.recommendations.every(isNonEmptyString) ||
      new Set(install.recommendations).size !== install.recommendations.length
    ) {
      throw new Error(
        `install.recommendations for repo "${repo}" must be an array of unique non-empty strings.`
      );
    }
  }
}

function validateCatalog(catalog) {
  if (!catalog || typeof catalog !== "object") {
    throw new Error("Catalog must be a JSON object.");
  }
  if (!catalog.org || !Array.isArray(catalog.sections) || !Array.isArray(catalog.projects)) {
    throw new Error("Catalog must define org, sections[], and projects[].");
  }

  const sectionIds = new Set();
  for (const section of catalog.sections) {
    if (!section.id || sectionIds.has(section.id)) {
      throw new Error(`Duplicate or missing section id: ${section.id}`);
    }
    sectionIds.add(section.id);
  }

  const repos = new Set();
  const slugs = new Set();
  for (const project of catalog.projects) {
    if (!project.repo) {
      throw new Error("Every project must have a repo field.");
    }
    if (repos.has(project.repo)) {
      throw new Error(`Duplicate repo in catalog: ${project.repo}`);
    }
    repos.add(project.repo);

    if (project.slug) {
      if (slugs.has(project.slug)) {
        throw new Error(`Duplicate slug in catalog: ${project.slug}`);
      }
      slugs.add(project.slug);
    }

    if (!sectionIds.has(project.section)) {
      throw new Error(`Unknown section "${project.section}" for repo "${project.repo}".`);
    }

    if (project.install !== undefined) {
      validateInstallOverride(project.repo, project.install);
    }
  }
}

async function resolveCatalog(catalog) {
  const publicRepos = await fetchAllPublicRepos(catalog.org);
  const repoMap = new Map(publicRepos.map((repo) => [repo.name, repo]));
  const warnings = [];

  const resolvedProjects = await mapWithConcurrency(
    catalog.projects,
    CONCURRENCY,
    async (project) => {
      const repoData = repoMap.get(project.repo);
      if (!repoData) {
        throw new Error(
          `Cataloged repo "${catalog.org}/${project.repo}" was not found among public repos.`
        );
      }

      const ghDesc = (repoData.description || "").trim();
      let description;
      let descriptionSource;
      if (project.descriptionOverride) {
        description = project.descriptionOverride.trim();
        descriptionSource = "override";
      } else if (ghDesc) {
        description = ghDesc;
        descriptionSource = "github";
      } else {
        description = project.descriptionFallback.trim();
        descriptionSource = "fallback";
        warnings.push(
          `${project.repo}: GitHub repository description is empty (using descriptionFallback).`
        );
      }

      const releaseRes = await fetchJson(
        `${API_BASE}/repos/${encodeURIComponent(catalog.org)}/${encodeURIComponent(
          project.repo
        )}/releases/latest`,
        { allow404: true }
      );
      const latestTag = releaseRes?.data?.tag_name || null;

      return {
        ...project,
        description,
        descriptionSource,
        stack: project.stackOverride || repoData.language || "—",
        version: project.versionOverride || latestTag || null,
        url: repoData.html_url || `https://github.com/${catalog.org}/${project.repo}`,
      };
    }
  );

  const cataloged = new Set(catalog.projects.map((p) => p.repo));
  const excluded = new Set(catalog.excludedRepos || []);
  const uncatalogedRepos = publicRepos
    .filter((repo) => !repo.archived && !cataloged.has(repo.name) && !excluded.has(repo.name))
    .map((repo) => repo.name)
    .sort();

  return {
    org: catalog.org,
    website: catalog.website,
    sections: catalog.sections,
    projects: resolvedProjects,
    warnings,
    uncatalogedRepos,
  };
}

function escapeTableCell(value) {
  return String(value).replace(/\s+/g, " ").trim().replace(/\|/g, "\\|");
}

function renderTable(projects) {
  const lines = [
    "| Project | Stack | Description | Latest | Status |",
    "| :--- | :--- | :--- | :--- | :--- |",
  ];
  for (const project of projects) {
    const link = `**[${project.repo}](${project.url})**`;
    const stack = `\`${escapeTableCell(project.stack)}\``;
    const desc = escapeTableCell(project.description);
    const latest = project.version ? `\`${escapeTableCell(project.version)}\`` : "—";
    const status = escapeTableCell(project.status);
    lines.push(`| ${link} | ${stack} | ${desc} | ${latest} | ${status} |`);
  }
  return lines.join("\n");
}

function renderCatalogMarkdown(resolved) {
  const suiteSections = resolved.sections.filter((s) => s.readmeGroup === "suite");
  const companionSections = resolved.sections.filter((s) => s.readmeGroup === "companions");

  const blocks = ["### The Suite"];
  for (const section of suiteSections) {
    const items = resolved.projects.filter((p) => p.section === section.id);
    if (items.length === 0) continue;
    blocks.push("", `#### ${section.title}`, "", renderTable(items));
  }

  for (const section of companionSections) {
    const items = resolved.projects.filter((p) => p.section === section.id);
    if (items.length === 0) continue;
    blocks.push("", "---", "", `### ${section.title}`, "", renderTable(items));
  }

  return blocks.join("\n");
}

async function writeStepSummary(lines) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  await appendFile(summaryPath, lines.join("\n") + "\n", "utf8");
}

async function main() {
  const rawCatalog = await readFile(CATALOG_PATH, "utf8");
  const catalog = JSON.parse(rawCatalog);
  validateCatalog(catalog);

  const resolved = await resolveCatalog(catalog);
  const rendered = renderCatalogMarkdown(resolved);

  const existingReadmeRaw = await readFile(README_PATH, "utf8");
  const existingReadme = existingReadmeRaw.replace(/\r\n/g, "\n");

  const beginIdx = existingReadme.indexOf(BEGIN_MARKER);
  const endIdx = existingReadme.indexOf(END_MARKER);
  if (beginIdx === -1 || endIdx === -1 || endIdx < beginIdx) {
    throw new Error(
      `profile/README.md must contain ${BEGIN_MARKER} followed by ${END_MARKER}.`
    );
  }

  const before = existingReadme.slice(0, beginIdx + BEGIN_MARKER.length);
  const after = existingReadme.slice(endIdx);
  const updatedReadme = `${before}\n\n${rendered}\n\n${after}`;
  const changed = updatedReadme !== existingReadme;

  const summary = [
    `## Org Profile Sync (${resolved.projects.length} projects)`,
    `- **profile/README.md:** ${changed ? (checkOnly ? "out of date" : "updated") : "up to date"}`,
  ];

  console.log(`Resolved ${resolved.projects.length} projects from ${resolved.org}.`);
  for (const warning of resolved.warnings) {
    console.warn(`WARN: ${warning}`);
  }
  if (resolved.warnings.length > 0) {
    summary.push(
      `- **Missing GitHub descriptions (${resolved.warnings.length}):** ${resolved.warnings
        .map((w) => `\`${w.split(":")[0]}\``)
        .join(", ")}`
    );
  }

  if (resolved.uncatalogedRepos.length > 0) {
    console.warn(
      `WARN: Uncataloged public repos (add to catalog/projects.json or excludedRepos): ${resolved.uncatalogedRepos.join(
        ", "
      )}`
    );
    summary.push(
      `- **Uncataloged public repos:** ${resolved.uncatalogedRepos
        .map((r) => `\`${r}\``)
        .join(", ")}`
    );
  }

  await writeStepSummary(summary);

  if (checkOnly) {
    if (changed) {
      console.error("profile/README.md is out of date. Run: node scripts/sync-readme.mjs");
      process.exit(1);
    }
    console.log("profile/README.md is up to date.");
    return;
  }

  if (changed) {
    await writeFile(README_PATH, updatedReadme, "utf8");
    console.log("Updated profile/README.md.");
  } else {
    console.log("No changes needed for profile/README.md.");
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
