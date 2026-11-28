#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { crearServidor } from "./server.js";

const server = crearServidor();
await server.connect(new StdioServerTransport());
console.error("chapin-mcp listo (stdio) 🇬🇹");
