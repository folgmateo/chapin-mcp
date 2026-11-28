# Cómo contribuir a chapin-mcp 🇬🇹

¡Gracias por querer ayudar! Este proyecto es chico y busca ser útil para agentes de IA en Guatemala, así que los casos reales (un NIT que nadie valida bien, un departamento mal escrito, una factura con un monto raro) son el mejor aporte.

> *English version below.*

## Antes de empezar

- Revisá los [issues abiertos](https://github.com/folgmateo/chapin-mcp/issues) y el [ROADMAP](ROADMAP.md). Los issues marcados como *good first issue* son un buen punto de partida.
- Para cambios grandes (nuevas herramientas, cambios de API), abrí un issue primero para conversar el diseño.
- Requisitos: Node.js 18 o superior (la CI prueba en Node 20, 22 y 24).

## Flujo de desarrollo

```bash
git clone https://github.com/folgmateo/chapin-mcp.git
cd chapin-mcp
npm install     # instala dependencias y compila
npm test        # tsc + node:test (unitarias y prueba MCP de punta a punta)
```

- El código fuente está en `src/`; `npm test` compila a `dist/` antes de correr `test/*.test.js`.
- No agregues dependencias nuevas sin discutirlo en un issue: el paquete debe seguir siendo liviano.
- Cada cambio de comportamiento necesita una prueba en `test/`. Un bug corregido debe quedar cubierto por una prueba que falle sin el arreglo.

## Reglas del dominio

- **Las validaciones son matemáticas o de formato.** No consultamos la SAT ni el RENAP, y no debemos prometer lo contrario en la documentación.
- Las fórmulas (NIT módulo 11, CUI, IVA 12%) deben citar su fuente en un comentario cuando no sean obvias.
- Los textos que ve el usuario (mensajes de error, letras de montos) están en español.

## Estilo de commits y PRs

- Mensajes de commit cortos en imperativo o con prefijo convencional (`fix:`, `feat:`, `docs:`, `test:`).
- Un PR por tema. Usá la [plantilla de PR](.github/PULL_REQUEST_TEMPLATE.md).
- La CI debe quedar en verde antes de pedir revisión.

## Reportar bugs y pedir features

Usá las plantillas de [bug report](.github/ISSUE_TEMPLATE/bug_report.md) o [feature request](.github/ISSUE_TEMPLATE/feature_request.md). Para bugs, incluí el input exacto que falló y la salida esperada: con eso casi siempre se reproduce en una prueba.

---

## English

Thanks for helping! This is a small project meant to be useful for AI agents in Guatemala, and real-world cases (a NIT nobody validates correctly, a misspelled department, an odd invoice amount) are the most valuable contributions.

### Before you start

- Check the [open issues](https://github.com/folgmateo/chapin-mcp/issues) and the [ROADMAP](ROADMAP.md). Issues labeled *good first issue* are a good starting point.
- For larger changes (new tools, API changes), open an issue first to discuss the design.
- Requirements: Node.js 18 or newer (CI tests Node 20, 22 and 24).

### Development workflow

```bash
git clone https://github.com/folgmateo/chapin-mcp.git
cd chapin-mcp
npm install     # installs dependencies and builds
npm test        # tsc + node:test (unit tests and an end-to-end MCP test)
```

- Source lives in `src/`; `npm test` compiles to `dist/` before running `test/*.test.js`.
- Don't add new dependencies without discussing it in an issue: the package should stay lightweight.
- Every behavior change needs a test in `test/`. A bug fix should come with a test that fails without the fix.

### Domain rules

- **Validations are arithmetic or format checks.** We do not query SAT or RENAP, and documentation must not imply otherwise.
- Formulas (NIT modulo 11, CUI, 12% IVA) should cite their source in a comment when they are not obvious.
- User-facing text (error messages, amounts in words) is in Spanish.

### Commits and PRs

- Keep commit messages short, in the imperative or with a conventional prefix (`fix:`, `feat:`, `docs:`, `test:`).
- One PR per topic. Use the [PR template](.github/PULL_REQUEST_TEMPLATE.md).
- CI must be green before review.

### Reporting bugs and requesting features

Use the [bug report](.github/ISSUE_TEMPLATE/bug_report.md) or [feature request](.github/ISSUE_TEMPLATE/feature_request.md) templates. For bugs, include the exact input that failed and the expected output: that is usually enough to write a reproducing test.
