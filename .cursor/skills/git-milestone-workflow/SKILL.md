---
name: git-milestone-workflow
description: Run a full assessment milestone through the mandatory Git flow (branch, implement, validate, docs, commit, push, merge --no-ff into main, push main, verify) and produce the Milestone Report. Use when starting or finishing a milestone, or when the user says "commit", "merge", "ship this milestone".
---

# Git milestone workflow

## 1. Start

```bash
git checkout main
git pull --ff-only origin main
git status --short          # must be clean, or document unrelated changes
git checkout -b feature/assessment-<scope>
```

Announce (in Indonesian): milestone name, objective, scope, acceptance criteria, branch, planned changes.

## 2. Implement

Only milestone-related changes. No drive-by refactors.

## 3. Validate

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Fix failures before continuing. Run E2E when the milestone touches a user flow.

## 4. Document

- `README.md`: features and status, structure, scripts, env vars, milestones table.
- `CHANGELOG.md`: new section `## [Milestone N] - YYYY-MM-DD` with `Added / Changed / Fixed / Removed / Security / Documentation` and the branch name.

## 5. Review

```bash
git status --short
git diff --stat
git diff
```

Check: no `.env`, tokens, `console.log`, stray TODOs, unintended files, unused deps.

## 6. Commit and push branch

```bash
git add -A
git commit -m "<type>(<scope>): <subject>" -m "<why>"
git push -u origin feature/assessment-<scope>
```

## 7. Merge into main

```bash
git checkout main
git pull --ff-only origin main
git merge --no-ff feature/assessment-<scope> -m "Merge branch 'feature/assessment-<scope>'"
pnpm lint && pnpm typecheck && pnpm test && pnpm build   # re-validate when code changed
git push origin main
```

## 8. Verify

```bash
git log --oneline -n 5
git ls-remote origin main          # hash must equal local main
git status --short
```

## 9. Milestone Report (Indonesian)

```
### Milestone Report
- Milestone:
- Status: Completed / Partially completed / Blocked
- Feature branch:
- Commit hash:
- Files changed:
- Features implemented:
- Tests and checks:
- Build result:
- Push result:
- Merge result:
- Main branch status:
- Remaining issues:
- Next milestone:
```

## Safety

Never force-push, reset, or rewrite `main`. If a push or merge fails, stop and report the exact error.
