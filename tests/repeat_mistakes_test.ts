// Each test stops a mistake that was made more than once in this repository. The rule table in AGENTS.md names them.
import { assert, command, temp } from "./helpers.ts";
import { HAND_WRITTEN } from "../scripts/build.ts";
import { join, replaceFolder, ROOT, save } from "../scripts/package.ts";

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

Deno.test("repository names come from scripts/repository.ts", () =>
  noMoreThan(
    {
      "scripts/repository.ts": 2,
      ".claude-plugin/plugin.json": 2,
      "orca-plugin.json": 2, // written by the build
      "README.md": 7,
      "docs/README.ja.md": 7,
      "docs/CONTRIBUTING.md": 1,
      "docs/harness/runtime.md": 1,
      "docs/setup.md": 1,
    },
    tracked.filter((p) => /\.(ts|js|json|md|yml)$/.test(p)),
    /(posaune0423|yuki-tm)(\/|\.|%2F)pstack-orca/g,
    "Import OFFICIAL or FORK from scripts/repository.ts. In scripts/host-terms.json write {{OFFICIAL}} or {{FORK}}.",
  ));

Deno.test("scripts replace folders with replaceFolder", () =>
  noMoreThan(
    {
      "scripts/package.ts": 1, // replaceFolder itself; the rest delete their own temporary folders
      "scripts/bot_install.ts": 1,
      "scripts/check_panel.ts": 1,
      "scripts/check_shares.ts": 1,
      "scripts/sync_grok_bots.ts": 1,
      "scripts/sync_upstream.ts": 1,
    },
    tracked.filter((p) => /^scripts\/.*\.ts$/.test(p)),
    /\b(remove|rm)(Sync)?\([^;]*?recursive: true/g,
    "Use replaceFolder(stage, target) from scripts/package.ts, which keeps the old folder until the new one is in place.",
  ));

Deno.test("replaceFolder keeps the old folder when the new one cannot be moved in", () =>
  temp((d) => {
    const stage = join(d, "stage"), target = join(d, "target");
    save(join(stage, "SKILL.md"), "new");
    save(join(target, "SKILL.md"), "old");
    const read = () => Deno.readTextFileSync(join(target, "SKILL.md"));
    assert.throws(
      () =>
        replaceFolder(stage, target, (from, to) => {
          if (from === stage) throw Error("disk full");
          Deno.renameSync(from, to);
        }),
      /disk full/,
    );
    assert.equal(read(), "old");
    replaceFolder(stage, target);
    assert.equal(read(), "new");
    assert.deepEqual(Array.from(Deno.readDirSync(d), (e) => e.name), [
      "target",
    ]);
  }));

Deno.test("the runtime adapter names skill folders only in its host table", () => {
  const path = "docs/harness/runtime.md",
    lines = Deno.readTextFileSync(join(ROOT, path)).split("\n"),
    start = lines.findIndex((l) => l.startsWith("| Host |")),
    end = lines.findIndex((l, i) => i > start && !l.startsWith("|"));
  assert(start >= 0, path + " has no host table");
  for (const row of lines.slice(start + 2, end)) {
    const [, host, , project, user] = row.split("|").map((c) => c.trim());
    assert(
      project?.startsWith("`.") && user?.startsWith("`~/"),
      `${path}: give ${host} its project and user skill folders in the host table`,
    );
  }
  const outside = lines.flatMap((l, i) =>
    (i < start || i >= end) && /\.\w+\/skills\b/.test(l)
      ? [`${path}:${i + 1}`]
      : []
  );
  assert.equal(
    outside.join("\n"),
    "",
    'This file applies to every host. Say "this host\'s project skills folder" and put the path in the host table.',
  );
});

Deno.test("workflows and instructions run checks through deno task ci", () =>
  noMoreThan(
    {},
    tracked.filter((p) =>
      p.startsWith(".github/") || p === "AGENTS.md" || p === "CLAUDE.md"
    ),
    /deno task (fmt --check|lint|check|test|check-panel|plugin-size)(?![\w-])/g,
    "Run `deno task ci`. Add a new check to CHECKS in scripts/ci.ts.",
  ));
