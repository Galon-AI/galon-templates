# Changelog

All notable changes to this repository are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Issue templates, a pull request template, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` and this changelog.
- Badges at the top of the README.

### Changed

- `static-site` now holds only the web files and its README. Its deploy script moved to `tools/deploy-static.mjs`, and the README starts with the Galon CLI (`galon init static-site`, then `galon deploy`).

## 2026-11-28

### Added

- Initial public release with four templates: `static-site`, `function-hello`, `send-email` and `search-index`, plus a placeholder for Python apps (`django-coming-soon`).
- `SECURITY.md` and the MIT license.
