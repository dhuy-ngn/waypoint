# 0024. Generate contract code without committing it

- Status: Accepted
- Date: 2026-12-01

## Context and problem statement

[ADR 0023](0023-openapi-as-the-api-contract.md) commits the code generated from `openapi.yaml`, and has CI check that it is up to date. The generated files repeat the contract in every change to it, and add to what a pull request shows. This needs deciding whether Git keeps them.

## Considered options

1. Commit them, and check in CI that they are up to date.
2. Ignore them in Git, and generate them on install and before the Turborepo tasks that need them.
3. Ignore them in Git, and generate them only before those tasks. Not discussed, listed for comparison.

## Decision outcome

Option 2: Git keeps only the contract and the settings that generate code from it.

Why the other options were rejected:

- Committed files: every contract change also changes files that nobody edits.
- Only before tasks: after a fresh clone, an editor, and a command that skips Turborepo, would not find the files.

### Rules

These replace the rule in ADR 0023 that a check in CI fails when generated code does not match the file, and its choice to commit generated files. The rest of ADR 0023 stays, including that nobody edits generated code.

- Git ignores `packages/contracts/src/generated/`.
- `generate`, in `packages/contracts`, validates the contract with `kubb validate`, and then generates the code. A contract that either step rejects fails it.
- `pnpm install` runs it, through the `prepare` script.
- In Turborepo, `check-types`, `test`, `build`, and `dev` run it first, for `contracts` and for the packages that depend on it. It is not cached.

### Still open

- Whether Go code generated from the contract is committed. Decide when the backend is set up.

## Consequences

### Positive

- Pull requests show changes to the contract without the code that repeats it.
- The generated code cannot be out of date in the repository, and hand edits to it cannot be committed.

### Negative

- Reviews do not show how the generated code changes, including after a Kubb upgrade. Compare the output by hand when upgrading.
- The old check showed any change in the output. Now a mistake in the contract that Kubb accepts fails only if a type check or a test notices it. A misspelled type, such as `strin`, passes both `kubb validate` and generation.
- `pnpm install` fails while the contract is one that `generate` rejects.
- Running `pnpm install` again with nothing to install does not generate the files. After changing the contract or switching branches, run `generate`, or use a Turborepo task. A command that skips Turborepo, such as `pnpm --filter`, uses the files as they are.
- Changing the contract while `dev` is running does not generate them again.
- Wherever the code is built, Kubb has to be installed and run.
