// Each test stops a mistake that was made more than once in this repository. The rule table in AGENTS.md names them.
import { assert, command } from "./helpers.ts";
import { HAND_WRITTEN } from "../scripts/build.ts";
import { join, ROOT } from "../scripts/package.ts";

const generated = /^(skills|agents|bots|docs\/guide)\//;
const tracked = command("git", ["ls-files"]).out.trimEnd().split("\n").filter(
  (p) =>
    !/^(vendor|tests)\/|^CHANGELOG\.md$/.test(p) &&
    (!generated.test(p) || p in HAND_WRITTEN),
);

// Counts matches per file. `known` is what was there when the rule was added: fewer is fine, more fails.
function noMoreThan(
  known: Record<string, number>,
  paths: string[],
  pattern: RegExp,
  instead: string,
) {
  const added = paths.flatMap((p) => {
    const found = Deno.readTextFileSync(join(ROOT, p)).match(pattern)?.length ??
      0;
    return found > (known[p] ?? 0)
      ? [`${p}: ${found}, at most ${known[p] ?? 0}`]
      : [];
  });
  assert.equal(added.join("\n"), "", instead);
}

Deno.test("workflows and instructions run checks through deno task ci", () =>
  noMoreThan(
    {},
    tracked.filter((p) =>
      p.startsWith(".github/") || p === "AGENTS.md" || p === "CLAUDE.md"
    ),
    /deno task (fmt --check|lint|check|test|check-panel|plugin-size)(?![\w-])/g,
    "Run `deno task ci`. Add a new check to CHECKS in scripts/ci.ts.",
  ));
