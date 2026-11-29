# Git

- Commit or push only when asked.
- Do not commit directly to `main`. Work on a branch such as `docs/overview-adrs` or `ci/github-actions`, and open a pull request.
- Write [Conventional Commits](https://www.conventionalcommits.org/): `type: summary` or `type(scope): summary`, for example `feat(web): add dark mode with next-themes`.
- Keep each commit to one logical change.
- Commit `pnpm-lock.yaml` with dependency changes. CI installs with `--frozen-lockfile`.
- Never commit secrets or `.env` files.
