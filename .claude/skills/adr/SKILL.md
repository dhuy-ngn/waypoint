---
name: adr
description: Write a new architecture decision record for Waypoint, or replace an existing one, and update every document that repeats the decision.
argument-hint: "[the decision, or the ADR to replace]"
disable-model-invocation: true
---

# Architecture decision records

Request: $ARGUMENTS

ADRs live in `docs/adr`. **Accepted** ADRs are rules. **Proposed** ADRs describe intent and are not settled.

## 1. Read first

- [The template](../../../docs/adr/0000-template.md).
- Every ADR on the same subject, including proposed ones.
- The rules, READMEs, and code that the decision affects.

If the request conflicts with an accepted ADR, say so before writing. If it changes what a proposed ADR plans, say that too.

## 2. Settle the decision

Find these in the request and the conversation. Ask about any that are missing and would change what you write.

- The problem, and what needs deciding.
- The options, the one chosen, and why each other one was rejected.
- The status. Use Proposed unless the user has said the decision is accepted.
- Whether it replaces an earlier ADR, in whole or in part.

Do not invent options, reasons, or agreement. If an option was not actually discussed, say so in the ADR. If a reason is your inference, tell the user.

Check claims about a library against its docs for the installed version. For Next.js, follow [apps/web/AGENTS.md](../../../apps/web/AGENTS.md). State what has not been tried.

## 3. Write it

- Name the file `NNNN-title.md`, using the next free number.
- Follow the template and delete its comments. Use today's date.
- Keep it short. Include the downsides under Negative consequences.
- Make a replacement readable on its own: restate the rules that still apply.

## 4. Replace an earlier ADR

Ask before changing any ADR's status, unless the user has already asked for that change. A proposed ADR does not replace an accepted one.

- **In whole:** set the old status to `Superseded by NNNN`. Leave the rest of its text as it was.
- **In part:** keep the old status. Add a note under it that names the new ADR and the rule it replaces.

Update earlier notes that point to the replaced ADR.

## 5. Update what repeats the decision

Search for the old ADR number, its filename, and the wording of the old rule. A rule is often repeated without a link. Check:

- `CLAUDE.md` and `.claude/rules/`, including the list of proposed ADRs in `architecture.md`.
- Root, app, and package READMEs.
- Other ADRs that depend on the old rule. Edit a proposed ADR's text if it is now wrong. Ask before editing the decision in an accepted one.

## 6. Check and report

- Search again for the old wording.
- Check that relative links to and from the changed files resolve.
- Run the checks listed in `CLAUDE.md`.

Report the ADR's status, what it replaces, the other files you changed, any reasons you inferred, and open questions. Do not commit unless asked.
