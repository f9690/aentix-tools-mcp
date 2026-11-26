#!/usr/bin/env node
// Aentix Tools — MCP server. Exposes Aentix's catalog of instant, browser-based
// online tools to AI agents (Claude Desktop, Cursor, and any MCP client).
// It fetches the live catalog from https://aentix.com/api/tools.json and lets the
// agent search it and hand the user the exact tool URL to open in their browser.

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const BASE = process.env.AENTIX_BASE || "https://aentix.com";

let katalog = null;
let pobranoAt = 0;
const TTL_MS = 10 * 60 * 1000; // odśwież katalog co 10 min

async function pobierzKatalog() {
  const teraz = Date.now();
  if (katalog && teraz - pobranoAt < TTL_MS) return katalog;
  const r = await fetch(`${BASE}/api/tools.json`, { headers: { accept: "application/json" } });
  if (!r.ok) throw new Error(`catalog fetch failed: ${r.status}`);
  const j = await r.json();
  katalog = Array.isArray(j.tools) ? j.tools : [];
  pobranoAt = teraz;
  return katalog;
}

const server = new Server(
  { name: "aentix-tools", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "search_tools",
      description:
        "Search Aentix's catalog of instant, browser-based online tools (converters, " +
        "calculators, generators, formatters, color/CSV/PDF/text/SEO utilities and more). " +
        "Returns the best-matching tool names, descriptions and URLs to open in the browser.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description:
              "What the user wants to do, e.g. 'convert csv to json', 'color palette', 'compress pdf'.",
          },
        },
        required: ["query"],
      },
    },
    {
      name: "list_tools",
      description: "List all Aentix browser-based tools with their URLs.",
      inputSchema: { type: "object", properties: {} },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  let tools;
  try {
    tools = await pobierzKatalog();
  } catch (e) {
    return { content: [{ type: "text", text: `Could not load catalog: ${e.message}` }], isError: true };
  }
  const { name, arguments: args } = req.params;
  let wynik;
  if (name === "search_tools") {
    const q = String(args?.query || "").toLowerCase();
    const slowa = q.split(/\s+/).filter(Boolean);
    wynik = tools
      .map((t) => {
        const hay = `${t.name} ${t.description || ""}`.toLowerCase();
        const score = slowa.reduce((s, w) => s + (hay.includes(w) ? 1 : 0), 0);
        return { t, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((x) => x.t);
    if (wynik.length === 0) wynik = tools.slice(0, 10);
  } else if (name === "list_tools") {
    wynik = tools;
  } else {
    return { content: [{ type: "text", text: `Unknown tool: ${name}` }], isError: true };
  }
  const tekst = wynik
    .map((t) => `- ${t.name}: ${t.url}${t.description ? ` — ${t.description}` : ""}`)
    .join("\n");
  return { content: [{ type: "text", text: tekst || "No tools found." }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
