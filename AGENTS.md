# pstack-orca development

## What to edit

- Edit the sources in the [build map](docs/CONTRIBUTING.md#what-the-build-does) for generated files under `skills/`, `agents/`, `bots/`, and `docs/guide/`. Register hand-written exceptions in `HAND_WRITTEN` in [scripts/build.ts](scripts/build.ts) and include the runtime adapter line in hand-written skills. [Review upstream changes before updating the pins](docs/CONTRIBUTING.md#taking-in-upstream).
- Edit `scripts/host-terms.json` or `scripts/lauren-bots.json` for host wording and bots. Preserve upstream engineering rules, check mappings against actual tool schemas, and describe bots by their Orca tasks. Report only observed model availability, installs, and live tests.
- Use `scripts/sync_upstream.ts` for Git sources and `scripts/sync_grok_bots.ts` for published recipes. Keep originals, locks, and provenance in `vendor/`. Preserve licensing and attribution.
- Edit package metadata in `.claude-plugin/plugin.json`. Put docs in `docs/` and match the Japanese README's sections to the English README. Edit [scripts/readme_tables.ts](scripts/readme_tables.ts) or its inputs for tables inside `generated` markers.

## Regenerate and verify

```sh
deno task fmt
deno task build
deno task ci
```

Use temporary project and bot folders for install tests. Orca manages its [bot-home instructions](docs/harness/orca-bot-layout.md#files-orca-owns-and-rewrites). Leave global skills, real bots, schedules, and paid sessions alone. Get separate authorization to read chats, send messages, start workers, or enable schedules.

## Rules for mistakes made more than once

When the owner corrects you, fix the mistake and add its rule here. If the rule is already here without a check, add the check in the same change. Drop a rule once its mistake can't happen.

| Rule | Enforced by |
| --- | --- |
| Take repository names from [scripts/repository.ts](scripts/repository.ts): `FORK` for this package's installs, releases and links, `OFFICIAL` for the published bot copies. | [tests/repeat_mistakes_test.ts](tests/repeat_mistakes_test.ts) |
| Replace a folder with `replaceFolder` in [scripts/package.ts](scripts/package.ts), so a failed update keeps the old one. | The same test file |
| Name a host's skill folders only in the host table in [runtime.md](docs/harness/runtime.md). | The same test file |
| Run and list checks only through `deno task ci`. | The same test file |
| Open pull requests and push tags on `origin`, the owner's fork. Touch the official repository only when the owner names it. | Nothing in the repository. Run `gh repo set-default` once per clone so `gh pr create` picks the fork. |
