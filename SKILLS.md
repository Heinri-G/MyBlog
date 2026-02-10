# SKILLS — MyBlog Knowledge Base

A running log of solved problems, gotchas, and project-specific learnings.

---

## Project Overview

| Item | Value |
|------|-------|
| Stack | TypeScript, Node.js, Express, PostgreSQL, Quill.js v2 |
| Dev server | `npm run dev` (nodemon + ts-node) on port 3000 |
| Database | PostgreSQL `myblog`, auto-creates `posts` table on startup |
| Frontend | Vanilla HTML/CSS/JS served from `public/` |
| Rich text | Quill.js v2 (CDN), stores HTML in `posts.content` |

---

## Tech Stack Notes

- **PostgreSQL**: Using `pg.Pool` with `DATABASE_URL` from `.env`. Table auto-created via `initializeDatabase()` on server start.
- **Quill.js v2**: Loaded from `cdn.jsdelivr.net`. HTML output via `quill.root.innerHTML`. Content loaded back via `quill.clipboard.convert({ html })`.
- **Express**: Static files from `public/`, API under `/api/posts`. Body parser set to 10MB limit for rich content.

---

## Solved Problems

### 1. PowerShell Execution Policy on Windows
**Problem**: `npm install` fails in PowerShell with "running scripts is disabled on this system".
**Solution**: Use `cmd /c "npm install"` instead to bypass PowerShell execution policy.

---

## Gotchas

- `.env` is in `.gitignore` — remember to create it on fresh clones.
- Quill produces `<p><br></p>` for empty content — check `quill.getText().trim()` to detect truly empty editor.
- `LEFT(content, 300)` in the list query returns raw HTML snippet — `stripHtml()` on the frontend cleans it for display.

### Security: `.env` and Credentials
- **Local dev**: Storing `DATABASE_URL` in `.env` is fine — it's gitignored and stays on your machine only.
- **Production**: Never deploy `.env` files. Use the hosting platform's environment variable UI instead (Render, Railway, Heroku, Vercel all have this).
- **GitHub Actions**: Use GitHub Secrets for CI/CD pipelines.
- **Managed databases** (Supabase, Neon, Railway) give you a connection string — no password to manage yourself.
