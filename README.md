# KerkenezDev `.github`

Organization metadata, shared project catalog, and automated profile sync for **[KerkenezDev](https://github.com/KerkenezDev)** and **[kerkenez.dev](https://kerkenez.dev)**.

> The public GitHub organization profile README is rendered from [`profile/README.md`](./profile/README.md), not this root file.

## Repository Layout

| Path | Purpose |
| :--- | :--- |
| `catalog/projects.json` | **Single source of truth** for curated sections, ordering, statuses, URL slugs, SEO metadata, and fallback descriptions across both GitHub and `kerkenez.dev`. |
| `catalog/projects.schema.json` | JSON Schema validating `catalog/projects.json`. |
| `profile/README.md` | Organization profile README. The suite tables between `BEGIN:AUTO-GENERATED-CATALOG` and `END:AUTO-GENERATED-CATALOG` are auto-generated. |
| `scripts/sync-readme.mjs` | Zero-dependency Node.js script that syncs `profile/README.md` with `catalog/projects.json` and the GitHub REST API. |
| `.github/workflows/sync-org-profile.yml` | Scheduled (every 6h) + push + manual workflow that keeps `profile/README.md` up to date. |
| `docs/CATALOG_AND_SYNC.md` | Full maintainer guide for adding new apps, configuring overrides, and managing automated sync. |

## Quick Commands

Requires Node.js >= 20. Setting `GITHUB_TOKEN` avoids unauthenticated rate limits:

```powershell
$env:GITHUB_TOKEN = gh auth token
node scripts/sync-readme.mjs
node scripts/sync-readme.mjs --check
```

## Documentation

- See [`docs/CATALOG_AND_SYNC.md`](./docs/CATALOG_AND_SYNC.md) for the full catalog schema, onboarding checklist for new apps, and troubleshooting.
