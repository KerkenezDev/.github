# Catalog & Automated Sync Guide

This document explains how **KerkenezDev** keeps its GitHub organization profile README (`profile/README.md`) and website (`kerkenez.dev`) automatically synchronized with repository descriptions, primary languages, and latest GitHub Release tags.

---

## Architecture

`catalog/projects.json` in this **public** repository is the single source of truth for curated metadata (sections, ordering, status badges, short URL slugs, Schema.org categories, and fallback descriptions). Dynamic metadata (descriptions, primary language, and latest release tags) is pulled live from the GitHub REST API using zero extra secrets.

```mermaid
flowchart LR
  subgraph GH["GitHub Org: KerkenezDev"]
    REPOS["Public Repos<br/>(description, language, latest release)"]
    CATALOG["KerkenezDev/.github<br/>catalog/projects.json"]
  end

  subgraph PROFILE["KerkenezDev/.github Actions"]
    SYNC_README["scripts/sync-readme.mjs<br/>(every 6h / push / manual)"]
    ORG_README["profile/README.md"]
  end

  subgraph SITE["KerkenezDev/KerkenezDev Actions"]
    SYNC_SITE["scripts/sync-site.mjs<br/>(every 6h / dispatch / manual)"]
    PUBLIC["public/<br/>index.html, llms.txt, releases.json,<br/>_redirects, sitemap.xml"]
  end

  CF["Cloudflare Workers Builds<br/>(kerkenez.dev)"]

  REPOS --> SYNC_README
  CATALOG --> SYNC_README
  SYNC_README --> ORG_README

  REPOS --> SYNC_SITE
  CATALOG -.raw.githubusercontent.com.-> SYNC_SITE
  SYNC_SITE --> PUBLIC
  PUBLIC --> CF
```

### Zero-Secret Design

Because `KerkenezDev/.github` and all cataloged repositories are public:
- Both workflows authenticate only with their built-in `GITHUB_TOKEN`.
- No cross-repo PAT is required for normal scheduled syncing.
- **Optional instant trigger:** To make `kerkenez.dev` update immediately whenever `catalog/projects.json` is pushed, add a fine-grained PAT named `WEBSITE_DISPATCH_TOKEN` (scoped only to `KerkenezDev/KerkenezDev` with `Contents: Read and write`) as a repository secret in `KerkenezDev/.github`. When unset, the dispatch step is skipped automatically and the website picks up changes on its next scheduled run (every 6 hours) or manual `workflow_dispatch`.

---

## Field Resolution Rules

Both `scripts/sync-readme.mjs` and the website's `scripts/sync-site.mjs` follow the exact same resolution order:

| Field | Resolution Priority |
| :--- | :--- |
| **Description** | `descriptionOverride` → live GitHub repo `description` → `descriptionFallback` |
| **Stack** | `stackOverride` → live GitHub repo `language` → `"—"` |
| **Version** | `versionOverride` → latest GitHub Release `tag_name` → `null` (`—` in README, omitted on site) |

If a cataloged repository has an empty GitHub description, the sync script falls back to `descriptionFallback` and logs a warning (visible in stdout and the GitHub Actions job summary).

Any public, non-archived repository in `KerkenezDev` that is not in `projects[]` and not listed in `excludedRepos[]` is also reported as a warning so newly created repos are never forgotten.

---

## Adding a New App or Repository

Follow this checklist whenever a new project joins the organization:

1. **Create the public repository** under `KerkenezDev` (e.g., `KerkenezDev/KerkenezExample`).
2. **Set the GitHub repository description** — this automatically becomes the description on both `profile/README.md` and `kerkenez.dev`:
   ```powershell
   gh repo edit KerkenezDev/KerkenezExample --description "Short, accurate summary of the app."
   ```
3. **Publish a GitHub Release** (when ready) so the version pill and `https://kerkenez.dev/releases.json` manifest update automatically from `/releases/latest`.
4. **Register the repo in `catalog/projects.json`** inside the appropriate section (`core`, `desktop`, `specialized`, or `companions`), providing:
   - `repo`, `name`, `section`, `status`, `slug`, `applicationCategory`, `operatingSystem`, `descriptionFallback`.
   - Keep `descriptionFallback` populated even when GitHub's description is set, as a safety net.
   - Standard Windows apps need **zero `install` fields** — `scripts/sync-site.mjs` auto-derives install metadata into `releases.json` (only add `install` for genuine exceptions; see [Optional Install Overrides](#optional-install-overrides-projectsinstall)).
5. **Run the local check & sync** in this repo:
   ```powershell
   $env:GITHUB_TOKEN = gh auth token
   node scripts/sync-readme.mjs
   node scripts/sync-readme.mjs --check
   ```
6. **Review `git diff`** and commit/push `catalog/projects.json` and `profile/README.md` to `main`.
7. **Verify on the website repo** (`KerkenezDev-dev`):
   ```powershell
   $env:GITHUB_TOKEN = gh auth token
   npm run sync:local
   npm run sync:check:local
   ```
   - To exclude a repo intentionally (meta repos, experiments, jokes), add its name to `excludedRepos` in `catalog/projects.json` instead of `projects`.
   - Every cataloged project is automatically exposed in `https://kerkenez.dev/releases.json` for in-app update checks (integration guide: `KerkenezDev/KerkenezDev/docs/RELEASES_API.md`).

---

## `catalog/projects.json` Field Reference

Validated against `catalog/projects.schema.json`.

### Top-Level Fields

| Field | Required | Description |
| :--- | :---: | :--- |
| `org` | Yes | GitHub organization slug (`"KerkenezDev"`). |
| `website` | Yes | Canonical site URL (`"https://kerkenez.dev"`). |
| `excludedRepos` | Yes | Public repo names intentionally omitted from the catalog (e.g., `.github`, `KerkenezDev`, `KerkenezCalculator`). |
| `sections` | Yes | Ordered array of section definitions (see below). |
| `projects` | Yes | Ordered array of cataloged project entries (see below). |
| `monorepos` | No | Optional array of monorepo repositories whose sub-projects are auto-expanded from an in-repo manifest (see below). |

### Section Fields (`sections[]`)

| Field | Required | Description |
| :--- | :---: | :--- |
| `id` | Yes | Unique kebab-case section key referenced by `projects[].section`. |
| `title` | Yes | Heading used in `profile/README.md` (e.g., `"Core Suite (Active)"`). |
| `siteTitle` | Yes | Heading used on `kerkenez.dev` (e.g., `"Core Suite · Active"`). |
| `gridCols` | Yes | Desktop column count on `kerkenez.dev` (`2`, `3`, or `4`). |
| `readmeGroup` | Yes | `"suite"` (nested under `### The Suite`) or `"companions"` (top-level section after `---`). |

### Project Fields (`projects[]`)

| Field | Required | Description |
| :--- | :---: | :--- |
| `repo` | Yes | Exact GitHub repository name (unique). |
| `name` | Yes | Human-readable display name used in Schema.org JSON-LD. |
| `section` | Yes | Must match a `sections[].id`. |
| `status` | Yes | One of `"Active"`, `"Open Beta"`, `"Preview"`, or `"Archived"`. |
| `slug` | No | Short URL redirect path on `kerkenez.dev` (e.g., `"mail"` → `kerkenez.dev/mail`). Must be unique across projects. |
| `applicationCategory` | No | Schema.org `SoftwareApplication.applicationCategory` (defaults to `"UtilitiesApplication"`). |
| `operatingSystem` | No | Schema.org `SoftwareApplication.operatingSystem` (defaults to `"Windows 10, Windows 11"`). |
| `descriptionFallback` | Yes | Used when the GitHub repo description is empty (and no `descriptionOverride` is set). |
| `descriptionOverride` | No | Forces a custom description instead of the live GitHub repo description. |
| `stackOverride` | No | Forces a custom stack label instead of GitHub's detected primary `language`. |
| `versionOverride` | No | Forces a custom version tag instead of the latest GitHub Release `tag_name`. |
| `install` | No | Overrides-only installer metadata for `releases.json` / Kerkenez Installer. Omit for standard Windows apps (see below). |

### Optional Install Overrides (`projects[].install`)

`scripts/sync-site.mjs` auto-derives the full `install` object in `https://kerkenez.dev/releases.json` from `repo`, `name`, `section`, `stack`, `operatingSystem`, and live GitHub Release assets. Standard Windows apps omit `install` completely so adding a new app requires zero extra boilerplate.

All properties inside `projects[].install` are optional:

| Field | Type | Default Auto-Derivation Rule |
| :--- | :--- | :--- |
| `supported` | `boolean` | `true` when `section !== "companions"` and `operatingSystem` does not match `/android/i`; otherwise `false`. |
| `packageType` | `"exe" \| "zip" \| null` | Auto-detected from `latest.assets` (`null` when unreleased or no matching asset). |
| `asset` | `string \| null` | Exact filename or `*` glob; defaults to `<Repo>.exe` (case-insensitive) → single non-CLI `.exe` (excluding `^k[a-z0-9-]+\.exe$`) → Windows `.zip` (`*-win-x64.zip` / `*-win64.zip` / `<Repo>*.zip`). |
| `executable` | `string` | Matched `.exe` filename, or `<Repo>.exe` for `.zip` packages / unreleased repos. |
| `shortcutName` | `string` | `project.name`. |
| `defaultDirName` | `string` | `project.repo`. |
| `uninstallKey` | `string` | `project.repo` (registry key under `HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\<uninstallKey>`). |
| `processNames` | `string[]` | `[executable]` (non-empty unique list when overridden). |
| `requiresDotNet` | `string \| null` | `"10.0-desktop"` when `stack === "C#"`, else `null`. |
| `requiresElevation` | `boolean` | `false`. |
| `minWindowsBuild` | `integer \| null` | `22000` when `operatingSystem === "Windows 11"`, else `null`. |
| `cli` | `{ asset, executable, label } \| null` | Auto-detected secondary `^k[a-z0-9-]+\.exe$` asset distinct from `executable` (`label: "<stem> CLI"`), or `null` to disable. |
| `recommendations` | `string[]` | `[]` (declarative checks such as `"desk-profile"`). |

Only genuine exceptions specify `install` in `catalog/projects.json` — currently:
- `KerkenezVault`: `requiresDotNet: null` (.NET 10 NativeAOT single binary).
- `KerkenezMental`: multi-exe `processNames` (`KerkenezMental.exe`, `KerkenezMental.App.exe`).
- `KerkenezWindow`: `recommendations: ["desk-profile"]`.
- `KerkenezSound`: multi-exe `processNames` (`KerkenezSound.exe`, `KerkenezSoundUI.exe`), `requiresElevation: true`, `recommendations: ["desk-profile"]`.

```json
{
  "repo": "KerkenezVault",
  "name": "Kerkenez Vault",
  "...": "...",
  "install": {
    "requiresDotNet": null
  }
}
```

### Monorepo Expansion (`monorepos[]`)

Monorepo repositories such as `KerkenezGaming` are listed under `monorepos[]` instead of flat `projects[]`. Sync scripts automatically expand each enabled sub-project into its target section and exclude the monorepo from uncataloged-repo warnings.

| Field | Required | Description |
| :--- | :---: | :--- |
| `repo` | Yes | Exact GitHub repository name (unique, must not also appear in `projects[]`). |
| `section` | Yes | Must match a `sections[].id` (e.g., `"gaming"`). |
| `catalogFile` | Yes | Repo-relative path to the generated JSON manifest (e.g., `"gaming-catalog.json"`). |

#### In-Repo Manifest Format
The referenced `catalogFile` may be a JSON array or an object with `projects[]` / `subprojects[]`. Entries with `enabled: false` are skipped. Common fields per entry:
- `id` (required): unique lowercase sub-project identifier matching scoped release tags (`<id>-v*`).
- `name`: display label shown in `profile/README.md` (defaults to `id`).
- `dir` (or `path`): sub-project folder used to link directly to `/tree/<default_branch>/<dir>`.
- `status`, `stack` (or `toolchains` inference), `description`, `enabled`, and optional `install` metadata.

#### Release Matching Rules
`scripts/sync-readme.mjs` fetches `GET /repos/<org>/<repo>/releases?per_page=100` (ignoring drafts) and resolves each sub-project's version as follows:
1. **Scoped release first:** Latest non-draft release matching `<id>-v<semver>` (prefix `<id>-` stripped for display, e.g., `genshin-overlay-v1.1.0` → `v1.1.0`).
2. **Monorepo fallback:** Latest non-draft `v<semver>` release whose assets match the sub-project's `install.asset` / `install.executable` / `asset` / `executable` (or, when the monorepo has only one enabled sub-project and no asset hint, the latest non-draft `v*` release with assets).
3. **Otherwise:** `—` (so unreleased sub-projects never inherit another tool's release tag).

#### Missing Manifest Fallback
If `catalogFile` returns HTTP `404` (e.g., before the monorepo's generator workflow publishes it), `sync-readme.mjs` logs a warning and renders a single temporary repository-level row under `section` using the latest monorepo `v*` release so scheduled syncs remain green.

---

## Editing `profile/README.md` Safely

Everything outside these two HTML comments is hand-maintained and never touched by the script:

```markdown
<!-- BEGIN:AUTO-GENERATED-CATALOG -->
...generated tables...
<!-- END:AUTO-GENERATED-CATALOG -->
```

- Edit the intro, `### Engineering Principles`, `### Contributing Device Telemetry`, or footer quote directly in `profile/README.md`.
- **Never** hand-edit the tables between the markers — update the GitHub repo, release tag, or `catalog/projects.json` instead.

---

## Sync Schedule & Manual Runs

| Workflow | Schedule | Other Triggers |
| :--- | :--- | :--- |
| `sync-org-profile.yml` (this repo) | Every 6 hours (`0 */6 * * *`) | Push to `main` touching `catalog/projects.json`, `scripts/sync-readme.mjs`, or workflow; `workflow_dispatch` |
| `sync-site.yml` (`KerkenezDev/KerkenezDev`) | Every 6 hours (`15 */6 * * *`) | `repository_dispatch` (`catalog-updated` when `WEBSITE_DISPATCH_TOKEN` is configured); `workflow_dispatch` |

To force a sync right after a release without waiting for the schedule:

```powershell
gh workflow run sync-org-profile.yml -R KerkenezDev/.github
gh workflow run sync-site.yml -R KerkenezDev/KerkenezDev
```

---

## Backfilling Empty GitHub Descriptions

All 21 cataloged repositories currently have live GitHub descriptions. If a future repository is added without one, the sync script falls back to `descriptionFallback` and logs a warning until you set it on GitHub:

```powershell
gh repo edit KerkenezDev/<RepoName> --description "Short, accurate summary of the app."
```

After running that command, the next scheduled or manual sync pulls the live description automatically with zero warnings.
