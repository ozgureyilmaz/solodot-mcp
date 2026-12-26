<img src="assets/orb.png" alt="solodot" width="60" height="60">

# solodot · Store checks for shopping agents

Give your assistant a public product link. See which variant, price and availability a shopping agent can read. Turn missing information into a checklist for your developer.

[Download the ChatGPT plugin](https://github.com/ozgureyilmaz/solodot-mcp/releases/latest/download/solodot-chatgpt.zip) · [Download the Grok plugin files](https://github.com/ozgureyilmaz/solodot-mcp/releases/latest/download/solodot-grok.zip) · [Try the Japan eSIM](https://www.solodot.io/example-product2.html) · [Tool reference](docs/tools.md)

The **plugin** includes a [store-check skill](skills/store-check/SKILL.md), connection settings and a logo. The **MCP server** runs on solodot.io and supplies four tools. You can also connect directly if your client supports remote MCP. A direct connection provides the tools. Install the plugin or add its skill separately to get the guided workflow.

## Start with one question

> Use solodot to read https://www.solodot.io/example-product2.html without saving a report. Would the plan cover 2 GB on my phone and 8 GB through a laptop hotspot for a week? What if the laptop needs 9 GB?

The fictional USD 24 plan shares **10 GB** across both devices. Two plus eight fits exactly. Two plus nine is 1 GB over. The seven-day clock starts at the first supported connection in Japan. This fixture has no checkout or activation.

## Install

| Client | Setup |
| --- | --- |
| ChatGPT web | Where plugin uploads are available, open **Plugins → Add ZIP file** and choose [solodot-chatgpt.zip](https://github.com/ozgureyilmaz/solodot-mcp/releases/latest/download/solodot-chatgpt.zip). Review the connection, enable the plugin and try it in a new conversation. [OpenAI help](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt) |
| ChatGPT desktop and Codex | Add the repository marketplace using the commands below. Reopen the Plugins Directory and look for **solodot** under **solodot-public**. Local availability depends on the client and workspace. |
| Grok Bot | Open **Connect apps → Add a custom connector**, choose **Remote HTTPS** and enter the endpoint below. For the workflow, ask the Bot to save [store-check](skills/store-check/SKILL.md) as a private skill. [Grok Bot setup](https://docs.grok.com/grok-bot/computer-and-apps) |
| Other MCP clients | Add the [server entry](mcp.json) to your current configuration. Keep any existing servers. |

### Repository marketplace

```sh
codex plugin marketplace add ozgureyilmaz/solodot-mcp
codex plugin add solodot@solodot-public
```

### Hosted MCP connection

```text
https://www.solodot.io/api/mcp/seller
```

Use Streamable HTTP with no sign-in, custom headers or store credentials. Opening this URL as a normal web page can return HTTP 405. The client makes MCP requests via POST. GitHub downloads and direct connections are available independently of public directory review.

## Pick the right check

| Goal | Tool | New report? |
| --- | --- | --- |
| Read a published seller record from an exact product URL | `get_product` | No |
| Find issues in discovery, structured data and the path to checkout | `scan_store` | Creates or reuses one with permission |
| Summarize what the initial HTML exposes | `check_page` | Creates or reuses one with permission |
| Reopen a previous finding by report ID | `get_report` | No |

**Only use URLs safe to share.** Saved checks include the public URL, its query string and findings. Anyone with the report ID or link can read them for 90 days. A check can reuse a result for 24 hours. Do not supply credentials, signed URLs, customer data or private order links.

The two report creation tools work on ordinary public pages. The exact reader requires a [solodot product block](https://www.solodot.io/docs#format). A product read reports what the seller published. An audit cannot establish current inventory, recommendation placement or completed checkout. The plugin has no store-editing, payment or order tool.

[More examples](docs/tools.md) · [Build and test](docs/development.md) · [Scanner and support](https://www.solodot.io/scanner) · [Privacy](https://www.solodot.io/privacy) · [Terms](https://www.solodot.io/terms)

The [solodot mark](https://www.solodot.io/orb.png) adapts the Fluid Orb by [Rare UI](https://rareui.com/).
