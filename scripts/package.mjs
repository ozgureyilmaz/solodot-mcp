// Package only runtime files. Both exports contain the same seller workflow and endpoint.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
execFileSync(process.execPath, ['--test', 'test/package.test.mjs'], {stdio:'inherit'});
const out = resolve('dist');
mkdirSync(out, {recursive:true});
const stage = mkdtempSync(join(tmpdir(), 'solodot-export-'));
const common = ['assets/orb.png', 'skills/store-check/SKILL.md'];
const targets = [
  ['solodot-chatgpt.zip','plugins/solodot',['.codex-plugin/plugin.json', '.mcp.json', ...common]],
  ['solodot-grok.zip','.', ['.cursor-plugin/plugin.json', 'mcp.json', ...common]]
];
const checksums = [];
try {
  for (const [archive, source, files] of targets) {
    const root = join(stage, archive + '-root');
    const zip = join(stage, archive);
    for (const file of files) {
      const input = resolve(source, file);
      assert.equal(realpathSync(input), input);
      assert.ok(lstatSync(input).isFile());
      const target = join(root, file);
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(input, target);
      utimesSync(target, 946684800, 946684800);
    }
    execFileSync('zip', ['-q','-X',zip,...files], {cwd:root, env:{...process.env,TZ:'UTC'}});
    assert.deepEqual(execFileSync('unzip',['-Z1',zip],{encoding:'utf8'}).trim().split('\n'),files);
    for (const file of files) {
      assert.deepEqual(execFileSync('unzip',['-p',zip,file]),readFileSync(join(source,file)));
    }
    copyFileSync(zip,join(out,archive));
    checksums.push(createHash('sha256').update(readFileSync(zip)).digest('hex')+'  '+archive);
  }
  writeFileSync(join(out,'SHA256SUMS'),checksums.join('\n')+'\n');
  console.log(checksums.join('\n'));
} finally {
  rmSync(stage,{recursive:true,force:true});
}
