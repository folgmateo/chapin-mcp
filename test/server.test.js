import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { crearServidor } from "../dist/index.js";
import { VERSION } from "../dist/server.js";
import { readFileSync } from "node:fs";

async function conectar() {
  const [clienteT, servidorT] = InMemoryTransport.createLinkedPair();
  const server = crearServidor();
  const client = new Client({ name: "test", version: "1.0.0" });
  await Promise.all([server.connect(servidorT), client.connect(clienteT)]);
  return client;
}

const datos = (r) => JSON.parse(r.content[0].text);

test("el servidor expone todas las herramientas", async () => {
  const client = await conectar();
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), [
    "calcular_iva", "departamentos", "monto_en_letras", "telefono_whatsapp", "validar_cui", "validar_nit",
  ]);
  await client.close();
});

test("llamadas a herramientas por MCP", async () => {
  const client = await conectar();
  assert.equal(datos(await client.callTool({ name: "validar_nit", arguments: { nit: "576937-K" } })).valido, true);
  assert.equal(datos(await client.callTool({ name: "validar_cui", arguments: { cui: "1234567890101" } })).valido, true);
  const iva = datos(await client.callTool({ name: "calcular_iva", arguments: { monto: 112 } }));
  assert.equal(iva.iva, 12);
  assert.equal(iva.formato.base, "Q100.00");
  const letras = datos(await client.callTool({ name: "monto_en_letras", arguments: { monto: 1250.5 } }));
  assert.equal(letras.letras, "MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100");
  const tel = datos(await client.callTool({ name: "telefono_whatsapp", arguments: { telefono: "5555 1234", mensaje: "Hola" } }));
  assert.equal(tel.whatsapp, "https://wa.me/50255551234?text=Hola");
  const malo = await client.callTool({ name: "telefono_whatsapp", arguments: { telefono: "123" } });
  assert.equal(malo.isError, true);
  assert.equal(datos(await client.callTool({ name: "departamentos", arguments: {} })).length, 22);
  assert.equal(datos(await client.callTool({ name: "departamentos", arguments: { buscar: "Sololá" } })).codigo, "07");
  await client.close();
});

test("VERSION del servidor coincide con package.json", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(VERSION, pkg.version);
});
