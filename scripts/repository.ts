// The only file that names the repositories. Scripts and the plugin import these; scripts/host-terms.json writes
// {{OFFICIAL}} or {{FORK}} and the build fills them in.

// Orca's plugin listing, the published bot copies and the install instructions in the READMEs.
export const OFFICIAL = "posaune0423/pstack-orca";
// Where this checkout is tagged and released, so version-pinned links resolve here.
export const FORK = "yuki-tm/pstack-orca";

export const github = (repo: string) => `https://github.com/${repo}`;
