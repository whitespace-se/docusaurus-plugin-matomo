# Changelog

## [Unreleased]

- Report the correct page title on SPA navigation (tracking is deferred until
  Docusaurus has updated `document.title`) and send the previous page as
  referrer
- Escape option values embedded in the inline tracking script
- Ignore trailing slashes in `matomoUrl`
- Skip script injection when `matomoUrl` or `siteId`/`tagManagerContainerId` is
  missing instead of emitting a broken tracker
- `siteId` is now optional in the TypeScript types (Tag Manager mode)
- Smaller inline script; test files are no longer published
- Require Node.js 20+; upgrade dev tooling (TypeScript 7, Vitest 5, jsdom 31)

## [1.1.0] - 2025-09-04

- Added test suite with 16 tests covering all functionality and edge cases
- Fixed URL construction bug and improved client-side tracking error handling

## [1.0.0] - 2025-09-04

- Initial release with Matomo analytics and Tag Manager support for Docusaurus
