#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { crearServidor, VERSION } from "./server.js";

const args = process.argv.slice(2);

// Sin estas banderas el proceso espera en stdin, así que --help/--version deben salir antes.
if (args.includes("--version") || args.includes("-v")) {
  console.log(VERSION);
} else if (args.includes("--help") || args.includes("-h")) {
  console.log(`chapin-mcp ${VERSION}: servidor MCP (stdio) con utilidades de Guatemala.

Uso:
  chapin-mcp              inicia el servidor MCP por stdio (para Cursor, Claude, etc.)
  chapin-mcp --version    muestra la versión
  chapin-mcp --help       muestra esta ayuda

Documentación: https://github.com/folgmateo/chapin-mcp`);
} else {
  const server = crearServidor();
  await server.connect(new StdioServerTransport());
  console.error("chapin-mcp listo (stdio) 🇬🇹");
}
