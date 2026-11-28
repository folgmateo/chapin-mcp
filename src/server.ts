import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { validarNit } from "./nit.js";
import { validarCui } from "./cui.js";
import { DEPARTAMENTOS, buscarDepartamento } from "./geo.js";
import { agregarIva, desglosarIva, formatearQuetzales, montoEnLetras } from "./dinero.js";
import { enlaceWhatsApp, normalizarTelefono } from "./telefono.js";

export const VERSION = "1.0.0";

const json = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
});
const error = (mensaje: string) => ({
  content: [{ type: "text" as const, text: mensaje }],
  isError: true,
});

/** Crea el servidor MCP con todas las herramientas chapinas registradas. */
export function crearServidor(): McpServer {
  const server = new McpServer({ name: "chapin-mcp", version: VERSION });

  server.registerTool(
    "validar_nit",
    {
      title: "Validar NIT",
      description:
        "Valida un NIT de Guatemala (SAT) con su dígito verificador módulo 11. Acepta guiones/espacios y 'CF' (Consumidor Final).",
      inputSchema: { nit: z.string().describe("NIT a validar, p. ej. '576937-K'") },
    },
    async ({ nit }) => json(validarNit(nit)),
  );

  server.registerTool(
    "validar_cui",
    {
      title: "Validar CUI / DPI",
      description:
        "Valida el CUI de 13 dígitos del DPI guatemalteco (RENAP): dígito verificador, departamento y municipio.",
      inputSchema: { cui: z.string().describe("CUI del DPI, con o sin espacios") },
    },
    async ({ cui }) => json(validarCui(cui)),
  );

  server.registerTool(
    "calcular_iva",
    {
      title: "Calcular IVA (12%)",
      description:
        "Desglosa el IVA de un precio que ya lo incluye, o lo agrega a un monto base. Tasa por defecto: 12% (Guatemala).",
      inputSchema: {
        monto: z.number().nonnegative().describe("Monto en quetzales"),
        incluyeIva: z.boolean().default(true).describe("true si el monto ya incluye IVA (precio al consumidor)"),
        tasa: z.number().min(0).max(1).optional().describe("Tasa como fracción; por defecto 0.12"),
      },
    },
    async ({ monto, incluyeIva, tasa }) => {
      const r = incluyeIva ? desglosarIva(monto, tasa) : agregarIva(monto, tasa);
      return json({
        ...r,
        formato: { base: formatearQuetzales(r.base), iva: formatearQuetzales(r.iva), total: formatearQuetzales(r.total) },
      });
    },
  );

  server.registerTool(
    "monto_en_letras",
    {
      title: "Monto en letras",
      description:
        "Convierte un monto en quetzales a letras, como en facturas y cheques: 1250.5 → 'MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100'.",
      inputSchema: {
        monto: z.number().nonnegative().max(999_999_999_999.99).describe("Monto en quetzales"),
        estilo: z.enum(["mayusculas", "oracion"]).default("mayusculas"),
      },
    },
    async ({ monto, estilo }) =>
      json({ monto, formato: formatearQuetzales(monto), letras: montoEnLetras(monto, { estilo }) }),
  );

  server.registerTool(
    "telefono_whatsapp",
    {
      title: "Teléfono y enlace de WhatsApp",
      description:
        "Normaliza un teléfono de Guatemala (+502), indica si es móvil o fijo y genera un enlace wa.me con mensaje opcional.",
      inputSchema: {
        telefono: z.string().describe("Teléfono, p. ej. '5555 1234' o '+502 5555-1234'"),
        mensaje: z.string().optional().describe("Mensaje prellenado para WhatsApp"),
      },
    },
    async ({ telefono, mensaje }) => {
      const r = normalizarTelefono(telefono);
      if (!r.valido) return error(r.motivo ?? "Teléfono inválido");
      return json({ ...r, whatsapp: enlaceWhatsApp(telefono, mensaje) });
    },
  );

  server.registerTool(
    "departamentos",
    {
      title: "Departamentos de Guatemala",
      description:
        "Lista los 22 departamentos de Guatemala (código, cabecera, número de municipios) o busca uno por código o nombre.",
      inputSchema: { buscar: z.string().optional().describe("Código ('09') o nombre ('Quetzaltenango')") },
    },
    async ({ buscar }) => {
      if (!buscar) return json(DEPARTAMENTOS);
      const d = buscarDepartamento(buscar);
      return d ? json(d) : error(`No encontré el departamento "${buscar}"`);
    },
  );

  return server;
}
