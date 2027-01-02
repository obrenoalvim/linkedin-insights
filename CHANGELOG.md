# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- Files that are not a LinkedIn export, or that cannot be read, are refused with a clear message instead of showing an empty report or the library's English error.
- The momentum card no longer says "stable, +0%" when the previous 7 days had no impressions.
- Period labels with US-format dates are rewritten as DD/MM/YYYY.
- US-format exports covering only the first 12 days of a month were read as day/month, spreading one week over several months.
- Percentages use a decimal comma, like every other number on the page.
- Topics are read from post links with `-activity-` and `-ugcPost-`, not only `-share-`.
- Dropping a file outside the box on the start screen no longer leaves the page.
- The page opens without downloading the charts and the spreadsheet reader, which load when a file is chosen.

### Added

- Comparison with another period: a second export shows the variation of the four overview numbers.
- Preview image when the link is shared.
- Page title and description for search and link previews, `robots.txt` and `sitemap.xml`.
