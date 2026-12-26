import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const bytes = file => readFileSync(new URL('../'+file, import.meta.url));
const json = file => JSON.parse(bytes(file));
const root = 'plugins/solodot/';
const chat = json(root+'.codex-plugin/plugin.json');
const grok = json('.cursor-plugin/plugin.json');
const listing = chat.interface;
const ext = chat.extensions['com.openai'];
const base = 'https://www.solodot.io';
const record = json('.agents/plugins/marketplace.json').plugins[0];

test('matching plugin identities, versions and a scoped marketplace entry',()=>{
  assert.equal(chat.name,'solodot');
  assert.equal(record.source.path,'./plugins/solodot');
  assert.equal(record.name,chat.name);
  assert.match(chat.version,/^\d+\.\d+\.\d+$/);
  assert.equal(json('package.json').version, chat.version);
  for(const key of ['name','version','description','repository','homepage','author','keywords']) assert.deepEqual(grok[key],chat[key]);
  assert.equal(grok.displayName,listing.displayName);
});

test('one anonymous HTTPS seller server per bundle',()=>{
  const url = base + '/api/mcp/seller';
  assert.deepEqual(json('mcp.json'), { mcpServers: { solodot: { url } } });
  assert.equal(chat.mcpServers,'./.mcp.json');
  assert.deepEqual(json(root+'.mcp.json'), { mcpServers: { solodot: {
    url, extensions: { 'com.openai': { auth: { type: 'none' } } }
  } } });
  assert.equal(ext.review.commerce,false);
});

test('both bundles share one workflow and a square, opaque logo',()=>{
  const logo = bytes(grok.logo);
  assert.equal(logo.readUInt32BE(16),logo.readUInt32BE(20));
  assert.ok(logo.readUInt32BE(16)>=48 && logo.length<5*1024*1024);
  assert.equal(logo[25],2);
  for(const f of [listing.logo,listing.composerIcon])assert.deepEqual(bytes(root+f),logo);
  assert.equal(chat.skills,'./skills/');
  const path = 'skills/store-check/SKILL.md';
  assert.deepEqual(bytes(path),bytes(root+path));
  for(const term of ['get_product','scan_store','check_page','get_report','saveReport','90 days','24 hours']) assert.ok(bytes(path).toString().includes(term));
  assert.deepEqual(readdirSync(new URL('../'+root,import.meta.url)).sort(),['.codex-plugin','.mcp.json','assets','skills']);
});

test('listing, starter prompts and review scenarios meet local constraints',()=>{
  for(const [key,max] of Object.entries({displayName:30,shortDescription:30,longDescription:4000,developerName:80})) {
    assert.ok(listing[key]?.trim() && listing[key].length<=max,key);
  }
  assert.equal(listing.shortDescription.split('\n').length,1);
  assert.ok(chat.keywords.length<=25);
  assert.ok(listing.capabilities.length<=20 && listing.capabilities.every(c=>c.length<=120));
  assert.ok(listing.defaultPrompt.length<=3 && listing.defaultPrompt.every(p=>p.length<=128 && !p.includes('@')));
  assert.equal(new Set(listing.defaultPrompt).size,listing.defaultPrompt.length);
  for(const field of ['websiteURL','supportURL','privacyPolicyURL','termsOfServiceURL'])assert.equal(new URL(listing[field]).origin,base);
  const {positive,negative}=ext.review.test_cases;
  assert.equal(positive.length,5);
  assert.equal(negative.length,3);
  assert.ok([...positive,...negative].every(t=>t.prompt && t.description && t.expected_behavior));
  assert.deepEqual([...new Set(positive.flatMap(t=>t.tools_triggered.split(', ')))].sort(),['check_page','get_product','get_report','scan_store']);
  assert.ok(ext.publication.release_notes);
});
