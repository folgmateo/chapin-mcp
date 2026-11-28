# Roadmap de chapin-mcp 🇬🇹

> *English summary at the bottom.*

## Good first issues

### 1. Aceptar el prefijo "NIT:" al validar

- **Por qué:** en facturas y chats la gente escribe "NIT: 576937-K" o "NIT 576937-K". Hoy `validarNit` devuelve `Formato inválido`, aunque el número es correcto.
- **Dónde:** `src/nit.ts`, función `normalizarNit`. Hoy solo quita espacios, guiones y puntos. Hace falta quitar un prefijo opcional `NIT` (con `:` o sin él) antes de normalizar.
- **Pista:** agregá casos a `test/lib.test.js` en el bloque `NIT válido con verificador K`. Revisá que `CF` siga funcionando y que `NIT` solo no sea un NIT válido.

### 2. Buscar departamentos por cabecera parcial o alias

- **Por qué:** `buscarDepartamento("Antigua")` devuelve `undefined`, aunque la cabecera sea "Antigua Guatemala". Hoy solo sirven el nombre o la cabecera completos (sin tildes ni mayúsculas).
- **Dónde:** `src/geo.ts`, función `buscarDepartamento`. Hoy compara la cadena completa (sin tildes) contra `nombre` y `cabecera`. Podés aceptar coincidencias de la primera palabra de la cabecera o una lista de alias, sin cambiar los resultados exactos.
- **Pista:** los tests de departamentos están en `test/lib.test.js` (`Departamentos: 22 y 340 municipios`). Cuidá que "Guatemala" siga devolviendo el departamento 01 y no sea ambiguo con otra cabecera.

### 3. Mensaje claro cuando el monto excede el rango de letras

- **Por qué:** `montoEnLetras(999999999999.999)` lanza `RangeError: Se espera un entero entre 0 y 999,999,999,999` sin decir que el problema es el monto. La herramienta MCP `monto_en_letras` ya limita el monto con zod, pero la librería no.
- **Dónde:** `src/dinero.ts`, función `montoEnLetras` (valida con `validarMonto`) y `numeroALetras` (lanza el error genérico).
- **Pista:** validá el rango en `montoEnLetras` después de redondear a centavos, con un mensaje en español que incluya el monto máximo. Agregá la prueba junto a `Monto en letras estilo factura`.

## Próximas ideas

- **Municipios por nombre:** que `validarCui` devuelva también el nombre del municipio (hoy solo el código). Requiere una fuente oficial (INE o SEGEPLAN) para la lista de 340 municipios.
- **Herramienta `validar_nit` con verificación de formato de contribuyente** (persona individual vs. jurídica), sin consultar la SAT.
- **Transporte HTTP (Streamable HTTP)** además de stdio, para correr el servidor en un servicio compartido.
- **Publicación en npm** cuando la API se estabilice. Hoy se instala desde GitHub.
- **Más utilidades chapinas:** formato de fechas en español, RTU o NIT de empresas de Guatemala, redondeo de precios para cheques.

---

## English summary

**Good first issues:**

1. **Accept a "NIT:" prefix in `validarNit`** — `src/nit.ts` (`normalizarNit`) only strips spaces, dashes and dots. Add tests in `test/lib.test.js`.
2. **Partial or alias department lookup** — `src/geo.ts` (`buscarDepartamento`) only matches full names and seats. Keep exact matches unchanged.
3. **Clear error when an amount is out of range for words** — `src/dinero.ts` (`montoEnLetras`, `numeroALetras`) throws a generic `RangeError`. Validate after rounding to cents and add a test.

**Next ideas:** municipality names in `validarCui` (needs an official source), a taxpayer-type hint for NITs, Streamable HTTP transport, npm publication once the API is stable, more Guatemala-specific utilities.
