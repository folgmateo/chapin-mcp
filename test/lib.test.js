import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validarNit, calcularVerificadorNit, validarCui, DEPARTAMENTOS, buscarDepartamento,
  desglosarIva, agregarIva, formatearQuetzales, numeroALetras, montoEnLetras,
  normalizarTelefono, enlaceWhatsApp,
} from "../dist/index.js";

test("NIT válido con verificador K", () => {
  const r = validarNit("576937-K");
  assert.equal(r.valido, true);
  assert.equal(r.formateado, "576937-K");
  assert.equal(validarNit("576937k").valido, true);
});

test("NIT con verificador incorrecto", () => {
  const r = validarNit("576937-1");
  assert.equal(r.valido, false);
  assert.equal(r.verificadorEsperado, "K");
});

test("NIT: CF y formatos inválidos", () => {
  assert.equal(validarNit("cf").consumidorFinal, true);
  assert.equal(validarNit("").valido, false);
  assert.equal(validarNit("12A4-5").valido, false);
});

test("calcularVerificadorNit genera NITs que validan", () => {
  for (const cuerpo of ["1", "123456", "9876543", "44652710", "100200300"]) {
    const v = calcularVerificadorNit(cuerpo);
    assert.equal(validarNit(`${cuerpo}-${v}`).valido, true, cuerpo);
  }
  assert.throws(() => calcularVerificadorNit("12a"));
});

test("CUI válido", () => {
  const r = validarCui("1234 56789 0101");
  assert.equal(r.valido, true);
  assert.equal(r.departamento.nombre, "Guatemala");
  assert.equal(r.formateado, "1234 56789 0101");
});

test("CUI inválido: verificador, departamento, municipio, longitud", () => {
  assert.match(validarCui("1234567880101").motivo, /verificador/);
  assert.match(validarCui("1234567892301").motivo, /departamento/);
  assert.match(validarCui("1234567891806").motivo, /municipio/); // Izabal tiene 5
  assert.match(validarCui("123").motivo, /13 dígitos/);
});

test("Departamentos: 22 y 340 municipios", () => {
  assert.equal(DEPARTAMENTOS.length, 22);
  assert.equal(DEPARTAMENTOS.reduce((s, d) => s + d.municipios, 0), 340);
  assert.equal(buscarDepartamento("9").nombre, "Quetzaltenango");
  assert.equal(buscarDepartamento("peten").codigo, "17");
  assert.equal(buscarDepartamento("Cobán").nombre, "Alta Verapaz");
  assert.equal(buscarDepartamento("Narnia"), undefined);
});

test("IVA: desglose y agregado", () => {
  assert.deepEqual(desglosarIva(112), { base: 100, iva: 12, total: 112, tasa: 0.12 });
  assert.deepEqual(agregarIva(100), { base: 100, iva: 12, total: 112, tasa: 0.12 });
  const r = desglosarIva(99.99);
  assert.equal(Math.round((r.base + r.iva) * 100) / 100, 99.99);
  assert.throws(() => desglosarIva(-1));
});

test("Formato de quetzales", () => {
  assert.equal(formatearQuetzales(1234.5), "Q1,234.50");
  assert.equal(formatearQuetzales(0), "Q0.00");
  assert.equal(formatearQuetzales(1000000), "Q1,000,000.00");
  assert.equal(formatearQuetzales(-5), "-Q5.00");
  assert.equal(formatearQuetzales(-0.001), "Q0.00"); // sin "-Q0.00"
  assert.equal(formatearQuetzales(0.005), "Q0.01");
});

test("IVA rechaza tasas inválidas en vez de devolver NaN", () => {
  for (const tasa of [NaN, Infinity, -0.1, 1.5, "0.12"]) {
    assert.throws(() => agregarIva(100, tasa), RangeError, String(tasa));
    assert.throws(() => desglosarIva(100, tasa), RangeError, String(tasa));
  }
  assert.equal(agregarIva(100, 0).iva, 0);
  assert.equal(desglosarIva(100, 1).base, 50);
});

test("Números en letras", () => {
  const casos = {
    0: "cero", 1: "uno", 15: "quince", 16: "dieciséis", 21: "veintiuno", 22: "veintidós",
    30: "treinta", 31: "treinta y uno", 100: "cien", 101: "ciento uno", 500: "quinientos",
    999: "novecientos noventa y nueve", 1000: "mil", 1001: "mil uno", 2000: "dos mil",
    21000: "veintiún mil", 100000: "cien mil", 101000: "ciento un mil",
    1000000: "un millón", 2500000: "dos millones quinientos mil",
    21000000: "veintiún millones", 1000000000: "mil millones",
  };
  for (const [n, esperado] of Object.entries(casos)) assert.equal(numeroALetras(Number(n)), esperado, n);
  assert.equal(numeroALetras(21, true), "veintiún");
  assert.throws(() => numeroALetras(1.5));
});

test("Monto en letras estilo factura", () => {
  assert.equal(montoEnLetras(1250.5), "MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100");
  assert.equal(montoEnLetras(1), "UN QUETZAL CON 00/100");
  assert.equal(montoEnLetras(21), "VEINTIÚN QUETZALES CON 00/100");
  assert.equal(montoEnLetras(1000000), "UN MILLÓN DE QUETZALES CON 00/100");
  assert.equal(montoEnLetras(0.99, { estilo: "oracion" }), "Cero quetzales con 99/100");
  assert.equal(montoEnLetras(10.005), "DIEZ QUETZALES CON 01/100");
});

test("Teléfonos y WhatsApp", () => {
  assert.deepEqual(normalizarTelefono("+502 5555-1234"), {
    valido: true, e164: "+50255551234", nacional: "5555-1234", tipo: "movil",
  });
  assert.equal(normalizarTelefono("2222 3333").tipo, "fijo");
  assert.equal(normalizarTelefono("8555 1234").valido, false);
  assert.equal(normalizarTelefono("555").valido, false);
  assert.equal(enlaceWhatsApp("55551234", "Hola, quiero una cita"), "https://wa.me/50255551234?text=Hola%2C%20quiero%20una%20cita");
  assert.throws(() => enlaceWhatsApp("123"));
});
