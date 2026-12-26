import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { mcpServers } = JSON.parse(readFileSync(new URL('../mcp.json', import.meta.url)));
const endpoint = mcpServers.solodot.url;
assert.equal(endpoint, 'https://www.solodot.io/api/mcp/seller');
const protocolVersion = '2025-06-18';
let id = 0;

async function rpc(method, params = {}) {
  const current = ++id;
  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream',
      'MCP-Protocol-Version': protocolVersion,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: current, method, params }),
  });
  assert.equal(response.status, 200);
  const body = await response.text();
  const message = body.trimStart().startsWith('{') ? JSON.parse(body) :
    body.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => JSON.parse(line.slice(5))).find(item => item.id === current);
  assert.equal(message?.id, current);
  assert.ok(!message.error && !message.result?.isError, 'MCP failed for ' + method);
  return message.result;
}

async function product(slug) {
  const productUrl = 'https://www.solodot.io/' + slug;
  const result = await rpc('tools/call', { name: 'get_product', arguments: { productUrl } });
  const p = result.structuredContent;
  assert.equal(p.example, true);
  assert.equal(p.selection, 'exact');
  assert.equal(p.productUrl, productUrl);
  assert.equal(p.checkout, undefined);
  assert.equal(p.endpoints, undefined);
  return p;
}

test('anonymous seller tools and both fictional offers', async t => {
  const server = await rpc('initialize', { protocolVersion, capabilities: {}, clientInfo: { name: 'solodot-mcp-smoke', version: '1.1.0' } });
  assert.equal(server.serverInfo.name, 'solodot');
  await t.test('four seller tools, with storage consent for report creation', async () => {
    const { tools } = await rpc('tools/list');
    assert.deepEqual(tools.map(x => x.name).sort(), ['check_page', 'get_product', 'get_report', 'scan_store']);
    for (const tool of tools) {
      const writes = ['check_page', 'scan_store'].includes(tool.name);
      assert.equal(tool.annotations.readOnlyHint, !writes);
      if (writes) assert.ok(tool.inputSchema.required.includes('saveReport'));
    }
  });
  await t.test('cabin bag', async () => {
    const bag = await product('example-product.html');
    assert.equal(bag.id, 'cabin-55-black');
    assert.deepEqual(bag.price, { amount: '129.00', currency: 'EUR' });
  });
  await t.test('Japan eSIM shared allowance', async () => {
    const plan = await product('example-product2.html');
    assert.equal(plan.id, 'jp-esim-10gb-7d');
    assert.deepEqual(plan.price, { amount: '24.00', currency: 'USD' });
    const terms = Object.fromEntries(plan.attributes.map(a => [a.name, a.value]));
    assert.match(terms.Validity, /168 hours/);
    assert.match(terms.Hotspot, /full 10 GB shared/);
    assert.match(terms.Data, /10 GB total/);
  });
});
