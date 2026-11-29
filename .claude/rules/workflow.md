# Workflow

These rules keep each change small enough to understand and review, and make it safe to change a decision.

## Work in small steps

- If a task needs more than one step, propose the steps before writing code. Say what each one delivers.
- A step does one thing that can be reviewed on its own, with its tests and docs. Each step gets its own branch and pull request.
- Aim for at most about 300 changed lines in a step, not counting lockfiles and generated files. If a step will be larger, split it, or say why it cannot be split and ask first.
- Stop after each step. Start the next one only when asked.
- If the work grows beyond the agreed step, stop and say so.

```mermaid
flowchart TD
    plan[Propose steps and a diagram] --> agree{Agreed?}
    agree -- No --> plan
    agree -- Yes --> build[Build one step]
    build --> review[Explain it and stop for review]
    review --> changed{Changed your mind?}
    changed -- Yes --> plan
    changed -- No --> more{More steps?}
    more -- Yes --> build
    more -- No --> done[Done]
```

## Show how the parts connect

- Include a Mermaid diagram when a plan or a step involves three or more connected types, modules, or services, or a flow with branches. Skip it when it would only repeat a short list.
- Show the diagram with the plan, before the code. Mark which parts each step adds.
- Keep a diagram that stays useful in the README of the package it describes, and update it in the same change as the code. Put a diagram that only helps the review in the pull request description.
- Use the names from the code. Keep each diagram small enough to read at a glance, and split a larger one.

## When handing over a step

Say:

- What it does, in plain words.
- Which files to read, in order, and which ones need the closest look.
- Which choices you made without being asked.
- What you did not check.

## Changing a decision

Changing an earlier choice is allowed at any time. Do not argue for the old choice just because work was built on it.

1. Before editing, say what the change affects: code, tests, docs, ADRs, and pull requests. Say what it costs, and any real drawback of the new choice.
2. Propose how to get there in small steps, and wait for agreement.
3. Undo merged work with a new commit or pull request. Do not rewrite the history of `main`. Ask before discarding uncommitted or unmerged work.
4. If an ADR records the old choice: edit a Proposed one. Replace an Accepted one with a new ADR, and change its status only when asked.
