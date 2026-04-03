# Git Workflow — Hackathon

**Goal:** Move fast without breaking each other's work. Keep main stable for the demo.

---

## 1. Core Principles

1. `main` is always demo-ready — never push directly
2. All work happens in feature branches
3. Commits are small and intentional
4. Claude assists Git — it does NOT control it
5. Review every file Claude touches before committing

---

## 2. Branch Strategy

Format: `feature/<short-description>`

Examples:

- `feature/supabase-schema`
- `feature/heatmap-layer`
- `feature/report-form`
- `feature/clinic-markers`
- `feature/weekly-digest`

Rules:

- One feature per branch
- Branch off `main`, merge back into `main`
- Delete branch after merge

---

## 3. Starting Any Feature

```bash
git checkout main
git pull origin main
git checkout -b feature/
```

Never start work on a stale branch.

---

## 4. File Ownership

To prevent Claude conflicts, each dev owns specific areas.

### Seb (Backend / Data)

- `supabase/` — schema, migrations, seed scripts
- `lib/` — Supabase client, PostGIS queries, data fetching
- `app/api/` — API routes (report submission, GeoJSON endpoint)
- `types/` — shared TypeScript types

### Cedric (Frontend / Map)

- `app/` — pages and layout (excluding api/)
- `components/` — all React components
- `public/` — static assets

### Shared (coordinate before touching)

- `package.json` / `package-lock.json`
- `.env.example`
- `README.md`
- `tailwind.config.ts` / `next.config.ts`

---

## 5. Using Claude Code Safely

**Before prompting Claude:**

- Confirm you are on the correct branch
- Confirm branch is up to date with main

**When prompting Claude — always constrain scope:**

✅ Good:

- "Modify only `components/ReportForm.tsx`"
- "Add this function to `lib/queries.ts`, do not touch other files"

❌ Bad:

- "Refactor the project"
- "Clean up the codebase"
- "Fix everything"

**After Claude generates code:**

- Read the diff before staging anything
- Confirm no files outside your ownership were touched
- Never run `git add .` — always stage specific files

---

## 6. Commits

Format (Conventional Commits):
<type>: <short description>

Types: `feat` `fix` `refactor` `style` `chore`

Examples:
feat: add PostGIS radius query for nearby reports
fix: correct heatmap decay weight calculation
chore: seed 200 fake Montreal illness reports
style: improve mobile layout on report form

**Stage specific files only:**

```bash
git add src/components/ReportForm.tsx
git commit -m "feat: add 4-tap symptom report form"
```

---

## 7. Checkpoints (Use These Often)

Before any risky Claude prompt:

```bash
git add <relevant-files>
git commit -m "checkpoint: before adding X"
```

If something breaks:

```bash
git reset --hard HEAD
```

---

## 8. Pull Requests

When to open a PR:

- Feature works end-to-end
- No console errors
- Ready to merge

PR description must include:

- What was built
- What to test manually

Review process (hackathon speed):

- Teammate skims the diff
- Runs the app locally
- Approves and merges if nothing breaks

Use default **merge commit** on GitHub. No rebasing.

After merge:

```bash
git checkout main
git pull origin main
```

---

## 9. Merge Conflicts

1. Read both versions carefully
2. Preserve both functionalities where possible
3. When unsure — ask before deleting anything
4. Never delete large sections without confirming with teammate

---

## 10. Emergency Recovery

Undo last commit:

```bash
git reset --hard HEAD~1
```

Restore a single file from main:

```bash
git checkout main -- <file>
```

---

## 11. Pre-Demo Checklist

- [ ] All working branches merged into main
- [ ] App runs cleanly from a fresh `npm install`
- [ ] Seed data is loaded and map renders
- [ ] Realtime updates work (test with two browser tabs)
- [ ] No console errors on report submission
- [ ] Final commit on main: `chore: finalize hackathon demo`

---

## 12. Never Do This

- ❌ Push directly to `main`
- ❌ Run `git add .` blindly after Claude
- ❌ Let Claude modify files outside your ownership area
- ❌ Commit broken code without a `checkpoint:` label
- ❌ Work on the same file as your teammate simultaneously
- ❌ Merge without pulling main first

---

## Quick Reference

```bash
git checkout main && git pull
git checkout -b feature/your-feature
# build carefully with Claude
git add <specific-files>
git commit -m "feat: description"
git push origin feature/your-feature
# open PR → teammate reviews → merge → delete branch
```

**When in doubt: commit first, then proceed.**
