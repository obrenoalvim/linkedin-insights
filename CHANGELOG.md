# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- US-format exports covering only the first 12 days of a month were read as day/month, spreading one week over several months.
- Percentages use a decimal comma, like every other number on the page.

### Added

- Preview image when the link is shared.
- Page title and description for search and link previews, `robots.txt` and `sitemap.xml`.
