# Branch protection rulesets

These files describe the protection rules for `main` and `dev`. GitHub does not apply files in the repository automatically; import them once:

1. Repository **Settings → Rules → Rulesets**
2. **New ruleset → Import a ruleset**
3. Choose `protect-main.json`, review, and click **Create**. Repeat for `protect-dev.json`.

What they enforce on both branches:

- no deleting the branch and no force pushes,
- changes arrive through a pull request (no direct pushes),
- the CI job **Typecheck, test, build** must pass, with the branch up to date,
- review conversations must be resolved before merging.

Required approvals are set to `0` so a solo maintainer can merge their own pull requests once CI is green. Raise `required_approving_review_count` to `1` in the ruleset when there is more than one maintainer.

Note: GitHub only enforces rulesets and branch protection on **public** repositories (or private repositories on a paid plan).

The status check name must match the job name in `.github/workflows/ci.yml`. Run CI once on a pull request before importing, so the check appears in GitHub's list.
