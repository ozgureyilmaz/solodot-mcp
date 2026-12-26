# Build and verify the solodot plugin

Node.js 22+, Git, zip and unzip are sufficient. No dependency installation, API key or store access is needed.

```sh
npm test
npm run build
npm run test:live
```

The offline tests verify manifest agreement, the single anonymous seller server, listing limits, review cases and the packaged skill. The build uses an explicit four-file allowlist per ZIP and verifies the bytes after unpacking. The optional live suite lists tools and reads two fictional offers. It creates no reports.

| Path | Purpose |
| --- | --- |
| `.cursor-plugin/plugin.json`, `mcp.json` | Grok marketplace plugin metadata and the hosted MCP connection |
| `skills/store-check/SKILL.md`, `assets/orb.png` | Shared workflow and logo |
| `.agents/plugins/marketplace.json` | Installable repository marketplace named solodot-public |
| `plugins/solodot/.codex-plugin/plugin.json` | OpenAI package metadata, starter prompts and review scenarios |
| `plugins/solodot/.mcp.json` | OpenAI remote connection with explicit anonymous authentication |
| `dist/` | Generated archives and SHA-256 checksums, excluded from source control |

Change the root skill, icon, endpoint or OpenAI manifest, then run `npm run sync` to update the other package files. Update the endpoint assertions only after reviewing an intentional change of trust boundary. Rebuild and verify the release before distributing it.

For a local marketplace test in a disposable profile, run these commands from the repository root.

```sh
profile="$(mktemp -d)"
CODEX_HOME="$profile" codex plugin marketplace add "$PWD"
CODEX_HOME="$profile" codex plugin add solodot@solodot-public
CODEX_HOME="$profile" codex plugin list
```

Use the release ZIP for the intended client. GitHub's automatic source ZIP contains development files and is unsuitable for the ChatGPT upload form. The repository includes the client plugin and test code. The hosted Worker implementation is maintained separately.

## Check a downloaded release

Download both archives and SHA256SUMS to one directory. From that directory run `shasum -a 256 -c SHA256SUMS`. Compare the release tag with the manifest version. Report a security or privacy concern through [solodot support](https://www.solodot.io/scanner). Keep private URLs and customer details out of public issues.
