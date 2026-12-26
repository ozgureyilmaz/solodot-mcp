// The root skill and icon serve Grok. Mirror them into the scoped OpenAI package.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const write = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
const root = 'plugins/solodot';
const plugin = read(root + '/.codex-plugin/plugin.json');
const { mcpServers } = read('mcp.json');
assert.deepEqual(mcpServers, { solodot: { url: 'https://www.solodot.io/api/mcp/seller' } });
const { name, version, description, author, homepage, repository, keywords } = plugin;
write('.cursor-plugin/plugin.json', {
  name, displayName: plugin.interface.displayName, version, description, author,
  homepage, repository, logo: 'assets/orb.png', keywords
});
write('package.json', { ...read('package.json'), version });
write(root + '/.mcp.json', {
  mcpServers: { solodot: { ...mcpServers.solodot, extensions: { 'com.openai': { auth: { type: 'none' } } } } }
});
for (const file of ['assets/orb.png','skills/store-check/SKILL.md']) {
  mkdirSync(root + '/' + file.slice(0, file.lastIndexOf('/')), {recursive: true});
  copyFileSync(file, root + '/' + file);
}
