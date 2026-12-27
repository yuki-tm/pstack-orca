// Runs every check at the same time, locally and in CI. Add a check to CHECKS and both run it.
//   deno task ci                      # every check
//   deno task ci --base origin/main   # plugin-size also shows the change against this commit
//   deno task ci --shares             # also compare the published bot copies (needs the network)
import { parseArgs } from "node:util";
import { decode } from "./package.ts";

export const CHECKS: Record<string, string[]> = {
  fmt: ["--check"],
  lint: [],
  check: [],
  test: [],
  "check-panel": [],
  "plugin-size": [],
};

if (import.meta.main) {
  const { values } = parseArgs({
    args: Deno.args,
    options: { base: { type: "string" }, shares: { type: "boolean" } },
  });
  const checks = { ...CHECKS };
  if (values.base) checks["plugin-size"] = ["--base", values.base];
  if (values.shares) checks["check-shares"] = [];
  const failed: string[] = [];
  await Promise.all(
    Object.entries(checks).map(async ([name, args]) => {
      const start = performance.now();
      const r = await new Deno.Command("deno", {
        args: ["task", name, ...args],
        stdout: "piped",
        stderr: "piped",
      }).output();
      const seconds = ((performance.now() - start) / 1000).toFixed(1);
      if (!r.success) {
        failed.push(name);
        console.log(decode(r.stdout) + decode(r.stderr));
      }
      console.log(`${r.success ? "ok    " : "FAILED"} ${name} (${seconds}s)`);
    }),
  );
  if (failed.length) {
    console.error("Failed: " + failed.sort().join(", "));
    Deno.exit(1);
  }
}
