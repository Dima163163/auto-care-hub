# Repository protection policy

AutoCare Hub uses Git Flow with `dev` as the integration branch and `main` as
the production branch.

On 2026-10-23 the remote `main` protection was verified and corrected: one
approving code-owner review is required, stale approvals are dismissed,
`Application CI` is required on an up-to-date branch, and force pushes and
deletion are disabled. Repository auto-merge is enabled so the promotion pull
request can merge after all checks and the human review. Promotion PR #15
merged before this correction without an approving review; its CI passed, but
that historical review gap cannot be repaired retroactively.

## Required GitHub settings for `main`

These settings must be applied by a repository administrator in GitHub because
branch protection is remote repository state and cannot be encoded by a local
Git commit alone:

- under **Settings → Actions → General → Workflow permissions**, enable
  **Allow GitHub Actions to create and approve pull requests** so the protected
  promotion workflow can open the dev → main PR; this does not bypass the
  required human approval on `main`;
- require a pull request before merging;
- require at least one approving review from a code owner;
- dismiss stale approvals after new commits;
- require the aggregate `Quality / Application CI` check. It depends on
  security/dependency scanning, frontend checks and build, backend migrations,
  unit/integration checks and build, browser E2E, and real full-stack smoke;
- require branches to be up to date before merge;
- block force pushes and branch deletion;
- restrict direct pushes to the repository owner/release maintainers.

The checked-in `.github/workflows/promote-dev-to-main.yml` starts on a push to
`dev`, waits for a successful push-triggered `Quality PR-push` run for that exact commit, creates or
reuses the `dev` → `main` pull request, waits for the pull-request checks and a
successful `Quality` run named for that exact PR number and head SHA, and
enables GitHub auto-merge with a merge commit so the verified `dev` commit remains
in `main` history. Squashing the promotion previously made later `dev` → `main`
pull requests conflict even when the released trees matched. The workflow fails
closed if the repository setting
disallows the workflow token from creating pull requests; it never attempts to
bypass protected `main` with a direct push. A failed check leaves promotion
incomplete; fix the source branch and push a new commit to run the gates again.

On 2026-11-05, PR #46 merged after the prior PR #30 checks for the same head SHA
had passed, while PR #46's own browser E2E was still running. Its own Quality
later passed, but the timing exposed a gate gap. The PR-numbered run-name and
promotion waiter now prevent the **workflow** from enabling auto-merge until
that PR's `Application CI` passes. GitHub's generic required check can still
reuse an older result for the same SHA if someone manually enables auto-merge;
do not enable it outside the promotion workflow. Published CI must verify this
fix before the workflow is considered accepted.

PR #47 reached `dev` as `38cc855` and its push Quality/Application CI passed.
GitHub REST exposes the configured run-name in both `name` and `display_title`;
the initial waiter still filtered `name == Quality` and could not find that
successful run. The follow-up filters `Quality PR-push` for dev pushes and the
exact `Quality PR-<number>` for the promotion PR. Published CI and protected
promotion remain required before this follow-up is accepted.

PR #48 entered `dev` as `20c578a`; its push Quality and PR #49's own Quality
both passed. GitHub required a maintainer to approve running the bot-created
PR workflow. The promotion step's 45-minute timeout then expired before PR #49's
browser CI finished. The follow-up increases the bounded PR wait to 540 polls
and allows 110 minutes for that step within a 160-minute job. The exact commit,
PR identity, required checks, and human code-owner approval remain mandatory.
PR #49 passed its own Quality and Application CI after maintainer workflow
approval. The rerun promotion job passed, the code owner approved, and GitHub
auto-merged it as `2dfa294` with the verified `dev` as its second parent and
the same tree. No separate main push Quality run appeared after the bot merge:
GitHub suppresses most workflow events caused by `GITHUB_TOKEN`, including the
resulting push. The timeout change itself requires a separate published CI
cycle. A main push CI run must not be claimed for this release. See
[GitHub's `GITHUB_TOKEN` event semantics](https://docs.github.com/en/actions/concepts/security/github_token).

The checked-in `.github/CODEOWNERS`, `Quality` workflow, aggregate
`Application CI` job, and promotion workflow provide the review, status-check,
and promotion contract. They do not replace the administrator's remote
branch-protection toggle.

## Local workflow

1. Work on a short-lived feature branch from `dev`.
   If the current `origin/main` is not an ancestor of the candidate, merge it
   normally into that isolated branch and inspect the resulting diff. When
   main only adds prior release merge commits, confirm the application tree
   is unchanged before adding handoff notes. Merge this synchronization PR
   into `dev` with **Create a merge commit**: squash/rebase would discard the
   parent ancestry and can leave the promotion PR `behind` again. Run the
   complete exact-candidate checks after synchronization; do not weaken the
   up-to-date requirement or force-push either branch.
2. Run lint, frontend tests/build and the relevant backend checks.
3. Push the feature branch and open a pull request into `dev`.
4. Review the complete diff before merging into `dev`.
5. Let the protected promotion workflow promote `dev` to `main` after the
   complete CI gate and any configured code-owner approval pass.

Human direct pushes to `main` are prohibited by policy even when a local Git
client would technically allow them. The checked-in promotion workflow uses
only the protected `dev` → `main` pull request path after the full CI gate.
If the CI workflow fails, do not bypass it: diagnose the failing gate, fix it
on `dev`, and push again.
