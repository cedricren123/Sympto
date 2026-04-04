# Git Workflow — Hackathon

**Goal:** Move fast. Claude handles all Git. Humans just build and merge.

---

## 1. Core Principles

1. `main` is always demo-ready — never push directly
2. All work happens in feature branches
3. Claude Code owns all Git commands — never run git manually
4. When a feature is done, merge directly — no PRs, no waiting
5. Talk to your teammate instead of relying on process

---

## 2. Branch Strategy

Format: `feature/<short-description>`

Examples:

- `feature/supabase-schema`
- `feature/heatmap-layer`
- `feature/report-form`
- `feature/seed-data`

Rules:

- One feature per branch
- Branch off `main`, merge back into `main`
- Delete branch after merge

---

## 3. File Ownership

### Seb

- `supabase/`, `lib/`, `app/api/`, `types/`

### Cedric

- `components/`, `app/` (UI pages), `public/`

### Shared — say out loud before touching

- `package.json`, `.env.example`, `README.md`
- `tailwind.config.ts`, `next.config.ts`

---

## 4. Claude's Full Git Responsibility

### Start of every feature

```bash
git checkout main
git pull origin main
git checkout -b feature/
```

### During build

- Stage only specific relevant files — never `git add .`
- Commit after each logical change
- Follow conventional commit format

### After /gsd:verify-work passes

```bash
git checkout main
git pull origin main
git merge feature/
git push origin main
git branch -d feature/
```

---

## 5. Commit Format

<type>: <short description>

Types: `feat` `fix` `refactor` `style` `chore`

Examples:
feat: add PostGIS radius query for nearby reports
fix: correct heatmap decay weight calculation
chore: seed 200 fake Montreal illness reports

---

## 6. Checkpoints

Before any risky Claude prompt:

```bash
git add <specific-files>
git commit -m "checkpoint: before <action>"
```

If something breaks:

```bash
git reset --hard HEAD
```

---

## 7. Shared File Coordination

When either dev needs to touch a shared file:

1. Say "I'm touching package.json" out loud or on Discord
2. Other person stops, waits
3. First person commits and pushes
4. Other person pulls before continuing

---

## 8. Anti-Patterns — Claude Must Never Do

- ❌ Push directly to `main` without merging from branch
- ❌ Run `git add .`
- ❌ Commit broken code without `checkpoint:` label
- ❌ Touch files outside current feature scope
- ❌ Touch files owned by other developer
- ❌ Ask humans to run any Git command

---

## 9. End of Session

```bash
/gsd:pause-work
```

Next session:

```bash
git checkout main
git pull origin main
/gsd:resume-work
```

---

## 10. Pre-Demo Final Merge

When everything is done:

```bash
git checkout main
git pull origin main
# verify app runs cleanly
git tag v1.0.0-demo
git push origin --tags
```
