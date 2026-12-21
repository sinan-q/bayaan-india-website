# Project rules

- Commit after every change. Once a change is done and checked, commit it straight away without waiting to be asked. Stage only the files that change touched (never `git add -A`), and leave out unrelated work in progress, such as asset regenerations from `npm run assets`.
- Commit only; do not push unless asked. Pushing `main` auto-deploys to the staging site.
