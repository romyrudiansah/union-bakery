# Changelog

All notable changes to this project are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); entries are grouped by milestone.

## [Milestone 0] - 2026-12-01

Branch: `feature/assessment-setup`

### Added

- Assessment-specific Cursor rules in `.cursor/rules/` (project standards, Git workflow, Next.js App Router, React + TypeScript, Tailwind + shadcn/ui, accessibility, API & security, testing).
- Cursor skills in `.cursor/skills/` (UI implementation, API integration, frontend testing, UI quality review, Git milestone workflow, deployment & submission).
- `docs/requirements.md` with the requirement matrix, assumptions, and API summary extracted from the brief.
- `.gitignore`, `.editorconfig` (UTF-8, LF).

### Removed

- Legacy Vue/Nuxt Cursor rules, skills, and hooks copied from another project (they referenced files that do not exist here).
- Legacy `.claude/` agent configuration and state from another project.

### Documentation

- Initial `README.md` and `CHANGELOG.md`.
