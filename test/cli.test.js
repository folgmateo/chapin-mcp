import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { VERSION } from "../dist/server.js";

const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));

// stdin cerrado: si la CLI intentara iniciar el servidor, saldría por EOF en vez de quedarse esperando.
function correr(...args) {
  return new Promise((resolve) => {
    execFile(process.execPath, [cli, ...args], { timeout: 5000 }, (error, stdout, stderr) => {
      resolve({ code: error ? error.code : 0, stdout, stderr });
    });
  });
}

test("--version imprime la versión y sale con código 0", async () => {
  const r = await correr("--version");
  assert.equal(r.code, 0);
  assert.equal(r.stdout.trim(), VERSION);
  const corta = await correr("-v");
  assert.equal(corta.stdout.trim(), VERSION);
});

test("--help describe el uso y sale con código 0", async () => {
  const r = await correr("--help");
  assert.equal(r.code, 0);
  assert.match(r.stdout, /Uso:/);
  assert.match(r.stdout, /--version/);
  assert.equal(r.stderr, "");
});
