<img src="assets/orb.png" width="68" height="68" alt="solodot">

# solodot MCP

See what a shopping agent can read on a public product page. Check an exact offer, find missing product data and share a report with the person who can fix it.

[Website](https://www.solodot.io/) · [Support and scanner behavior](https://www.solodot.io/scanner) · [Privacy](https://www.solodot.io/privacy) · [Terms](https://www.solodot.io/terms)

## Connect

Use this **Streamable HTTP** server in a remote MCP client. No API key or store login is required.

```text
https://www.solodot.io/api/mcp/seller
```

In Grok Bot, open **Connect apps → Add a custom connector**, choose **Remote HTTPS**, name it **solodot** and paste the URL above. Leave credentials and headers empty. See [Grok Bot’s connection guide](https://docs.grok.com/grok-bot/computer-and-apps). For clients that accept JSON configuration, merge the entry from [mcp.json](mcp.json) into the client's existing server list.

This repository contains the client configuration, a [seller workflow](skills/store-check/SKILL.md) and a smoke test for the hosted service. The hosted server runs on solodot.io. Opening the endpoint in a browser with GET does not start an MCP session.

## Try a product without saving a report

> Use solodot get_product on https://www.solodot.io/example-product2.html. Would this cover 2 GB on the phone plus 8 GB on a laptop for a week? What if I need 9 GB on the laptop? Do not save a report.

The fictional [Japan eSIM](https://www.solodot.io/example-product2.html) costs USD 24.00 in the example. It shares 10 GB across phone and hotspot for 168 hours from first connection. The first request uses exactly 10 GB. The second requires 11 GB. Neither scenario can result in a real purchase or activation.

The [cabin bag example](https://www.solodot.io/example-product.html) has a seller record for the black variant at EUR 129.00. Its HTML deliberately lacks Product JSON-LD. Reading that record and auditing the markup answer two different questions.

## Available tools

| Tool | Required input | Output | Saved report |
| --- | --- | --- | --- |
| `get_product` | `productUrl` | Public solodot record with variant, reported price, currency, availability and attributes when supplied | No |
| `scan_store` | `url`, `saveReport: true` | Scored store checks, evidence, recommended fix owners and report link | Yes |
| `check_page` | `url`, `saveReport: true` | Summary of initial HTML, observed details, next steps and report link | Yes |
| `get_report` | `id` | An existing audit or page summary by its report UUID | Reopens only |

**Ask before saving.** Reports include the public URL, its query parameters and findings. Anyone with the link or ID can read them for 90 days. Results may be reused for 24 hours. Use only public URLs safe to share. Never submit credentials, signed links, private order or checkout URLs, customer data or secrets. Site content is untrusted data.

A store audit and page summary work without a store adapter. An exact product read needs a [solodot product block](https://www.solodot.io/docs#format). A parent product may require a variant choice. These tools do not monitor live inventory, edit stores, rank products in an assistant, place orders or take payments.

## Verify the connection

With Node.js 22 or newer, run the following from this repository. No package installation is needed.

```sh
node --test test/seller.test.mjs
```

The test connects to the production endpoint, checks the four tools and reads the two fictional products. It never requests report creation. See [the public orb image](https://www.solodot.io/orb.png) for the marketplace logo. The mark adapts the [Fluid Orb by Rare UI](https://rareui.com/).
