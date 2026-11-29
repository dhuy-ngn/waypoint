# Git

- Commit or push only when asked.
- Do not commit directly to `main`. Work on a branch such as `docs/overview-adrs` or `ci/github-actions`, and open a pull request.
- Write [Conventional Commits](https://www.conventionalcommits.org/): `type: summary` or `type(scope): summary`, for example `feat(web): add dark mode with next-themes`.
- Keep each commit to one logical change.
- Commit `pnpm-lock.yaml` with dependency changes. CI installs with `--frozen-lockfile`.
- Never commit secrets or `.env` files.

## Pull request descriptions

- Follow [the template](../../.github/pull_request_template.md), including when you pass the body to `gh pr create`, which replaces the template. Its comments say what goes in each section.
- Keep it short. Leave out what GitHub already shows, such as changed files, commits, and CI results.
- Report only checks that you ran. Say what you did not test.
- Delete "Notes for reviewers" if it is empty.
