# Release authoring

Release articles are stored as Markdown files in `src/content/releases/en/` and `src/content/releases/ja/`. Translations for the other seven languages are stored in `src/i18n/releases-i18n.json`.

## Required frontmatter

| Field | Requirement | Description |
| --- | --- | --- |
| `title` | Required string | Article title |
| `description` | Required string | Short summary |
| `publishedAt` | Required date | Original publication date, with timezone |
| `updatedAt` | Optional date | Set only when the article is actually updated |
| `version` | Required string | Verified mod release version |
| `minecraftVersions` | Required non-empty string array | Verified Minecraft versions |
| `loaders` | Required non-empty array | `Fabric`, `Forge`, or `NeoForge` |
| `breaking` | Boolean; defaults to `false` | Whether the release contains breaking changes |
| `draft` | Boolean; defaults to `true` | Whether the article is excluded from public output |
| `lang` | `en` or `ja` | Must match the article directory |
| `translationKey` | Required string | Stable identifier shared by translations |
| `slug` | Required lowercase slug | Unique URL segment within the language |

Dates must be valid date values. Prefer timezone-aware ISO 8601 values, such as `2026-01-01T09:00:00+09:00`.

## Drafts and publication

1. Create new articles with `draft: true`. Draft is also the schema default.
2. Keep the same `translationKey` across translations of the same release.
3. Only change `draft` to `false` after the release details, translations, and official download destinations have been checked.
4. Do not use a future `publishedAt` value as a scheduling mechanism. Publication is controlled by `draft`.
5. Drafts must not appear in release lists, detail pages, RSS feeds, sitemaps, or language-switch links.

## Translation behavior

The language switcher links to a published article with the same `translationKey`. If that translation is unavailable or still a draft, the link falls back to the release list for the selected language. Do not create links to unpublished or nonexistent pages.

## Validation

Run:

```sh
npm run check
npm run build
```

Review the generated pages and confirm that only intended published articles appear. Keep version numbers, Minecraft versions, loader support, and feature descriptions aligned with verified release information.
