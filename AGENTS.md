Save tokens. Don't do anything unnecessary.
- Keep replies short; no recaps of what you already said.
- Read only the lines you need; don't re-read files you just edited.
- Don't run builds, tests or type checks unless asked.

## Commit conventions

Include the actual model name after Claude when known.
- Keep one changed file per commit.
- Follow the recent commit-message style.
- End implementation commit messages with `in filename.ext`.
- Use `chore(scope/__tests__): add/update filename.test.ts` for tests.
- Use `@plumeria@x.y.z` as the exact commit message when committing release changesets.
- Release changesets are the only exception to the one-file-per-commit rule; commit both changeset files together.

## Pull requests

- Open a PR for compiler changes, type changes, major dependency updates, and any batch of 10 or more commits.
- Commit smaller docs and config changes and release changesets directly to `main`.
- Show the title and body before pushing the branch. Merge with "Rebase and merge".
- Keep at least one merged PR in the latest 30 commits on `main`; the Scorecard SAST score drops to 0 without one.

### Review loop

After opening a PR, repeat until the review has no findings left, including minor and optional ones:

1. Comment `@claude review see PR at <hash>` with the latest commit hash.
2. Wait for the review and check each finding against the code.
3. Fold the fixes into the existing commits and force-push the PR branch with `--force-with-lease`.

When you are the reviewer, read the whole PR diff at that hash, not only that commit, and check earlier findings against the current code before repeating them.

## Release changesets

- Release every package under the same version as the matching Plumeria release, starting at 22.0.0.
- Follow recent changeset conventions.
- Create one minor changeset for affected packages with a short English summary.
- Write each entry in that changeset as a list item.
- Start each list item with `Fix:`, `Feat:`, `Perf:`, `Refactor:` or `Update:`.
- Create a second minor changeset for the remaining version-aligned packages:
  `Bump version to x.y.z`.

Do not react to the generation of zero-virtual.css.

## UI building

Avoid unnecessary secondary labels and descriptions.
Let the layout do the talking.
Before writing Plumeria styles anywhere in this repo, read `docs/content/docs/ai.md` and follow it.
