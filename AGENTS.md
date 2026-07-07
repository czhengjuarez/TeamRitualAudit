# Agent instructions for Team Ritual Audit

See [README.md](README.md) for features, tech stack, and local setup.

## Git workflow

- Remote: `origin` → https://github.com/czhengjuarez/TeamRitualAudit
- Default branch: `main`
- Ask before committing or pushing, as usual — this section just saves re-deriving context: there's one remote, one branch, no CI gate.
- Never force-push, rewrite history (`rebase`, `commit --amend` on pushed commits), delete branches, or `reset --hard` without explicit confirmation.
- Never commit `src/config/google-auth.ts` or any other real credentials/secrets — it's gitignored for a reason.
- Write commit messages describing the "why", matching the style of existing history (`git log`).

## Project shape

- Frontend: React 19 + TypeScript + Vite, styled with Tailwind CSS plus the [Keel](https://github.com/czhengjuarez/Keel) design system (`@ops-forward/keel`). Keel's token CSS is vendored at `src/styles/keel-tokens.css` since the published npm package doesn't yet ship `tokens.css`.
- Theming: light/dark is driven by a `data-theme` attribute (see `src/components/ThemeToggle.tsx` and the bootstrap script in `index.html`), not the OS preference directly. Tailwind's dark variants are gated on `[data-theme="dark"]` (see `tailwind.config.js`).
- Backend: Cloudflare Worker (`src/worker.js`) serving the SPA plus a `/api/user-data` endpoint backed by an R2 bucket (`team-ritual-audit-data`).
- Data model: each team stores `data` (latest audit snapshot) plus a `history` array of one snapshot per quarter/year — this is what powers quarter-over-quarter trend tracking. See "Data Structure" in the README.
- `src/config/google-auth.ts` is gitignored; copy from `google-auth.example.ts` and fill in a real Google OAuth client ID to run auth locally.

## Commands

```bash
npm run dev      # local dev server, pinned to port 5173 (vite.config.ts, strictPort)
npm run build    # typecheck (tsc -b) + production build
npm run lint     # ESLint
wrangler deploy  # deploy to Cloudflare Workers (production: https://team-ritual-audit.coscient.workers.dev)
```

If port 5173 is already held by another project's dev server, `npm run dev` will fail rather than silently picking a different port — free the port or the Google OAuth origin whitelist stops matching.
