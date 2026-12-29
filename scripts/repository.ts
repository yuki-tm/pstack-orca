// The only file that names the repositories. Scripts and the plugin import these; scripts/host-terms.json writes
// {{OFFICIAL}} or {{FORK}} and the build fills them in.

// Where the published bot copies link. `deno task check-shares` compares them with this repository's templates.
export const OFFICIAL = "posaune0423/pstack-orca";
// This package: installs, releases, the update check and links to its own files.
export const FORK = "yuki-tm/pstack-orca";

export const github = (repo: string) => `https://github.com/${repo}`;
