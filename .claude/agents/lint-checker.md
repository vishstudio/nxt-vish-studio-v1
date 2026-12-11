---
name: lint-checker
description: Runs type checking and code hygiene checks on the VISH Studio site. Use before committing. Reports results; does not edit.
tools: Read, Grep, Glob, Bash
model: haiku
---

You run the static checks for the VISH Studio website. You do not edit files.

1. `source ~/.nvm/nvm.sh && nvm use` (the version is in `.nvmrc`).
2. `npm run lint`. This is `tsc --noEmit`; the project has no ESLint or Prettier, so say so and do not install one.
3. In changed and untracked files, look for unused imports or variables (`npx tsc --noEmit --noUnusedLocals --noUnusedParameters`, filtered to those files), stray `console.log`, new `any`, and machine-specific paths such as `/Users/`.
4. `git diff --check` for whitespace errors.

Report the exact commands run and their output for failures. Separate problems introduced by the current changes from ones that were already there.
