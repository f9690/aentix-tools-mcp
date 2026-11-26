# Aentix Tools — MCP server

An [MCP](https://modelcontextprotocol.io) (Model Context Protocol) server that gives AI agents —
**Claude Desktop, Cursor, and any MCP client** — access to [Aentix](https://aentix.com)'s catalog of
**instant, browser-based online tools**: converters, calculators, generators, formatters, color tools,
CSV/data tools, PDF and document utilities, text and SEO helpers, and more. Each tool opens and runs
directly in the browser — no install, no signup to try.

The agent can **search the catalog** and hand the user the exact tool URL to open.

## Tools exposed

- `search_tools(query)` — find the best-matching tools for a task (e.g. `convert csv to json`, `color palette`, `compress pdf`).
- `list_tools()` — list every tool with its URL.

The catalog is fetched live from `https://aentix.com/api/tools.json` (refreshed every 10 minutes).

## Install

Requires Node.js 18+.

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "aentix-tools": {
      "command": "npx",
      "args": ["-y", "github:f9690/aentix-tools-mcp"]
    }
  }
}
```

Once the package is published to npm, you can shorten the arg to `aentix-tools-mcp`.

### Cursor / other MCP clients

Use the same command (`npx -y github:f9690/aentix-tools-mcp`) as a stdio MCP server.

### From source

```bash
git clone https://github.com/f9690/aentix-tools-mcp
cd aentix-tools-mcp
npm install
node server.js
```

## Configuration

- `AENTIX_BASE` — override the base URL (default `https://aentix.com`).

## About Aentix

[Aentix](https://aentix.com) builds instant, browser-based online tools you can open and use in seconds.

## License

MIT (this connector). The Aentix tools and service are subject to the [Aentix Terms](https://aentix.com/legal/terms).
