# chapin-mcp 🇬🇹

[![CI](https://github.com/folgmateo/chapin-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/folgmateo/chapin-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)

**Servidor MCP + librería TypeScript con utilidades de Guatemala para agentes de IA.**
Conectalo a Cursor, Claude, Grok Bot o cualquier cliente MCP y tu agente podrá validar NITs y DPIs, desglosar el IVA, escribir montos en letras para facturas y armar enlaces de WhatsApp con +502, sin inventarse nada.

> *English version below.*

## Quickstart

Requiere Node.js 18 o superior. Aún no está publicado en npm: se instala desde GitHub o desde un clon.

```bash
git clone https://github.com/folgmateo/chapin-mcp.git
cd chapin-mcp
npm install      # instala dependencias y compila (prepare)
npm test         # 18 pruebas
node dist/cli.js --help
```

Después agregá el bloque de **Instalación en Cursor** (abajo) a tu cliente MCP. Si solo querés la librería:

```bash
npm install github:folgmateo/chapin-mcp
```

## Ejemplos

**1. Validar un NIT** (librería; el mismo resultado llega por la herramienta `validar_nit`):

```ts
import { validarNit } from "chapin-mcp";

validarNit("576937-1");
```

```json
{
  "normalizado": "5769371",
  "consumidorFinal": false,
  "formateado": "576937-1",
  "verificadorEsperado": "K",
  "valido": false,
  "motivo": "Dígito verificador incorrecto: se esperaba K"
}
```

**2. Desglosar el IVA de una factura y escribir el total en letras:**

```ts
import { desglosarIva, formatearQuetzales, montoEnLetras } from "chapin-mcp";

const { base, iva, total } = desglosarIva(1250.5); // precio al consumidor (IVA incluido)
console.log(formatearQuetzales(base), formatearQuetzales(iva), formatearQuetzales(total));
console.log(montoEnLetras(total));
```

```text
Q1,116.52 Q133.98 Q1,250.50
MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100
```

**3. Armar un enlace de WhatsApp desde un teléfono escrito a mano:**

```ts
import { enlaceWhatsApp, normalizarTelefono } from "chapin-mcp";

normalizarTelefono("+502 2222 3333");
// → { valido: true, e164: "+50222223333", nacional: "2222-3333", tipo: "fijo" }

enlaceWhatsApp("5555-1234", "Hola, quiero una cita");
// → "https://wa.me/50255551234?text=Hola%2C%20quiero%20una%20cita"
```

## ¿Por qué?

Los LLMs se equivocan con cosas muy chapinas: calculan mal el dígito verificador del NIT, no saben que el CUI trae el departamento y municipio, o escriben "veintiuno quetzales". `chapin-mcp` le da al agente **herramientas deterministas y probadas** para esas tareas.

## Herramientas MCP

| Herramienta | Qué hace | Ejemplo |
|---|---|---|
| `validar_nit` | Valida un NIT de la SAT (módulo 11, verificador `K`, acepta `CF`) | `576937-K` → válido |
| `validar_cui` | Valida el CUI del DPI (RENAP): verificador, departamento y municipio | `1234 56789 0101` → válido, Guatemala |
| `calcular_iva` | Desglosa o agrega IVA (12% por defecto) | `Q112.00` → base `Q100.00` + IVA `Q12.00` |
| `monto_en_letras` | Monto en letras estilo factura/cheque | `1250.50` → `MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100` |
| `telefono_whatsapp` | Normaliza teléfonos +502, móvil/fijo, enlace `wa.me` | `5555 1234` → `https://wa.me/50255551234` |
| `departamentos` | Los 22 departamentos: código, cabecera y nº de municipios | `Sololá` → `07` |

## Instalación en Cursor

Agregá esto a `.cursor/mcp.json` (en tu proyecto) o a `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "chapin": {
      "command": "npx",
      "args": ["-y", "github:folgmateo/chapin-mcp"]
    }
  }
}
```

Luego pedile al agente cosas como:

- *"Validá estos NITs de clientes y decime cuáles están malos"*
- *"Generá el texto de la factura por Q3,599.99 con el monto en letras"*
- *"Armame los botones de WhatsApp para estos teléfonos de la barbería"*

### Claude Desktop / otros clientes MCP

Mismo bloque `mcpServers` en el archivo de configuración del cliente. También podés correrlo directo:

```bash
npx -y github:folgmateo/chapin-mcp   # servidor MCP por stdio
npx -y github:folgmateo/chapin-mcp --help     # uso
npx -y github:folgmateo/chapin-mcp --version  # versión
```

## Uso como librería

```bash
npm install github:folgmateo/chapin-mcp
```

```ts
import { validarNit, validarCui, desglosarIva, montoEnLetras, enlaceWhatsApp } from "chapin-mcp";

validarNit("576937-K").valido;          // true
validarCui("1234567890101").departamento?.nombre; // "Guatemala"
desglosarIva(112);                      // { base: 100, iva: 12, total: 112, tasa: 0.12 }
montoEnLetras(21);                      // "VEINTIÚN QUETZALES CON 00/100"
enlaceWhatsApp("5555-1234", "Hola!");   // "https://wa.me/50255551234?text=Hola!"
```

## Desarrollo

```bash
npm install
npm test        # compila con tsc y corre los tests (node:test), incluida una prueba MCP de punta a punta
npm start       # levanta el servidor por stdio
```

Para contribuir, mirá [CONTRIBUTING.md](CONTRIBUTING.md) y el [ROADMAP.md](ROADMAP.md).

## Notas

- Las validaciones son **matemáticas/de formato**: confirman que un NIT o CUI *puede* existir, no que esté registrado en la SAT o el RENAP.
- Códigos de departamento y conteo de municipios (340 en total) según la división político-administrativa vigente.
- ¿Encontraste un caso raro? ¡Abrí un issue o PR!

---

## English

**MCP server + TypeScript library with Guatemala-specific utilities for AI agents.** Plug it into Cursor, Claude, Grok Bot or any MCP client so your agent can validate Guatemalan tax IDs (NIT) and national IDs (DPI/CUI), split 12% VAT (IVA), write amounts in Spanish words for invoices and checks, normalize +502 phone numbers into WhatsApp links, and look up the 22 departments.

**Tools:** `validar_nit`, `validar_cui`, `calcular_iva`, `monto_en_letras`, `telefono_whatsapp`, `departamentos`.

### Quickstart

Requires Node.js 18 or newer. Not published on npm yet: install from GitHub or from a clone.

```bash
git clone https://github.com/folgmateo/chapin-mcp.git
cd chapin-mcp
npm install      # installs dependencies and builds (prepare)
npm test         # 18 tests
node dist/cli.js --help
```

Then add the **Cursor setup** block below to your MCP client. For library use only: `npm install github:folgmateo/chapin-mcp`.

**Examples** (same code and output as the Spanish examples above):

```ts
import { validarNit, desglosarIva, formatearQuetzales, montoEnLetras } from "chapin-mcp";

validarNit("576937-1").valido;  // false (expected verifier: K)

const { base, iva, total } = desglosarIva(1250.5); // VAT-inclusive price
formatearQuetzales(base);       // "Q1,116.52"
formatearQuetzales(iva);        // "Q133.98"
montoEnLetras(total);           // "MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100"
```

**Cursor setup** (`.cursor/mcp.json`):

```json
{ "mcpServers": { "chapin": { "command": "npx", "args": ["-y", "github:folgmateo/chapin-mcp"] } } }
```

**As a library:** `npm install github:folgmateo/chapin-mcp`, then `import { validarNit } from "chapin-mcp"`.

Validation is checksum/format-based only; it does not query SAT or RENAP. Tested on Node 20, 22 and 24.

## Licencia / License

[MIT](LICENSE) © 2026 Mateo Folgar
