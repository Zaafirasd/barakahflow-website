# BarakahFlow website

The public website is static HTML, CSS and JavaScript. The interactive tour uses sample app screenshots. No account or app build is required.

- The homepage, guides, support and legal pages share assets/landing.css, assets/landing.js and assets/theme.js. The 404 page links to the current Zakat guide.
- Edit the five public guides in `scripts/guides.mjs`. Run `node scripts/build-guides.mjs` after editing them or the support header and footer. Commit the generated HTML along with the source. The savings planner runs locally without submitting amounts.
- Keep clean public URLs in `sitemap.xml` and linked from the homepage. Change a last-modified date only for substantive updates. Keep account pages and retired calculators out of the sitemap.
- Keep the legal documents and their update dates in sync with the app at /privacy-policy, /terms and /delete-account. Keep both static deletion paths identical. Run node scripts/check-legal.mjs from the app checkout to compare the published pages.
- Keep the structured FAQ in sync with the visible questions. The Zakat preview describes limited app access. Retired web calculator URLs still return 404.
- The four edition designs, sample screenshots, original landscape and font files live in assets/. Theme preferences are local. Motion respects reduced-motion preferences.

## Development

Run `node scripts/preview.mjs` for a local preview with clean URLs. Run `node scripts/build-guides.mjs --check` to check generated guides and `node scripts/check-site.mjs` to validate routes and assets. Run `node scripts/test-browser.mjs` for Chrome interaction and accessibility checks. The latter uses the development environment’s Playwright and axe-core installations. Set PLAYWRIGHT_RUNTIME_PACKAGE if Playwright is installed separately.

## Deployment

The current Android download is **1.4.1 (version code 10)**, updated 26 December 2026. This release refreshes the lock screen and the transition back into the app. On Android 11 and newer, open Menu → App Lock to enable device authentication. The app locks when the screen turns off or after 30 seconds away and hides the Recents preview. The signed APK uses the same application ID and signing certificate as 1.4.0 for in-place updates. The checksum is published at `downloads/barakahflow.apk.sha256`.

Vercel serves the main branch using the clean routes configured in vercel.json.

## License

Built with Barakah. All rights reserved.
