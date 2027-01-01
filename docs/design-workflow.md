# Design and implementation guidelines

This document describes how to maintain the website's visual design in the Astro codebase.

## Responsive review

Check the site at both mobile and desktop widths (for example, 390px and 1440px). Review the homepage, release list, and release detail pages in the supported languages.

Check for:

- Horizontal overflow and clipped content.
- Consistent spacing, typography, colors, and corner radii.
- Images preserving their intended aspect ratios.
- Videos and animated images behaving correctly on mobile and desktop.
- Navigation, language switching, and download links working as expected.
- Readable text contrast and accessible labels.

## Implementation

- Keep shared visual tokens and global styles in `src/styles/global.css`.
- Prefer reusable Astro components in `src/components/` for repeated interface elements.
- Keep translated interface and homepage copy in `src/i18n/`.
- Use the existing local font packages. Do not introduce external font CDNs without reviewing performance, privacy, and content-security implications.
- Preserve the GitHub Pages base path when constructing internal links and asset URLs.

## Validation and publishing

Run `npm run check` and `npm run build` before merging changes. Preview the generated site with `npm run preview` and verify key pages at mobile and desktop widths.

Changes merged into `main` are published by the GitHub Pages workflow. There is no automatic pull-request preview environment; review the local production build before merging.
