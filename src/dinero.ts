/** Utilidades de dinero en quetzales: IVA, formato y monto en letras (para facturas, cheques y recibos). */

export const TASA_IVA = 0.12;

const redondear = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export interface DesgloseIva {
  base: number;
  iva: number;
  total: number;
  tasa: number;
}

/** Separa el IVA de un precio que ya lo incluye (los precios al consumidor en Guatemala incluyen IVA). */
export function desglosarIva(totalConIva: number, tasa = TASA_IVA): DesgloseIva {
  validarMonto(totalConIva);
  validarTasa(tasa);
  const total = redondear(totalConIva);
  const base = redondear(total / (1 + tasa));
  return { base, iva: redondear(total - base), total, tasa };
}

/** Agrega el IVA a un monto sin impuesto. */
export function agregarIva(base: number, tasa = TASA_IVA): DesgloseIva {
  validarMonto(base);
  validarTasa(tasa);
  const b = redondear(base);
  const iva = redondear(b * tasa);
  return { base: b, iva, total: redondear(b + iva), tasa };
}

/** Formatea un monto como quetzales: 1234.5 → "Q1,234.50". */
export function formatearQuetzales(monto: number): string {
  validarMonto(monto, true);
  const redondeado = redondear(monto);
  const negativo = redondeado < 0; // -0.001 se muestra como "Q0.00", sin signo
  const [entero, dec] = Math.abs(redondeado).toFixed(2).split(".");
  const conComas = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negativo ? "-" : ""}Q${conComas}.${dec}`;
}

const UNIDADES = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
const ESPECIALES: Record<number, string> = {
  10: "diez", 11: "once", 12: "doce", 13: "trece", 14: "catorce", 15: "quince",
  16: "dieciséis", 17: "diecisiete", 18: "dieciocho", 19: "diecinueve",
  20: "veinte", 21: "veintiuno", 22: "veintidós", 23: "veintitrés", 24: "veinticuatro",
  25: "veinticinco", 26: "veintiséis", 27: "veintisiete", 28: "veintiocho", 29: "veintinueve",
};
const DECENAS = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const CENTENAS = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos",
  "seiscientos", "setecientos", "ochocientos", "novecientos"];

function apocopar(texto: string): string {
  return texto.replace(/veintiuno$/, "veintiún").replace(/(^|\s)uno$/, "$1un");
}

function menorAMil(n: number): string {
  if (n === 0) return "";
  if (n === 100) return "cien";
  const c = Math.floor(n / 100);
  const resto = n % 100;
  const partes: string[] = [];
  if (c > 0) partes.push(CENTENAS[c]);
  if (resto > 0) {
    if (resto < 10) partes.push(UNIDADES[resto]);
    else if (resto < 30) partes.push(ESPECIALES[resto]);
    else {
      const d = Math.floor(resto / 10);
      const u = resto % 10;
      partes.push(u === 0 ? DECENAS[d] : `${DECENAS[d]} y ${UNIDADES[u]}`);
    }
  }
  return partes.join(" ");
}

function menorAMillon(n: number): string {
  const miles = Math.floor(n / 1000);
  const resto = n % 1000;
  const partes: string[] = [];
  if (miles === 1) partes.push("mil");
  else if (miles > 1) partes.push(`${apocopar(menorAMil(miles))} mil`);
  if (resto > 0) partes.push(menorAMil(resto));
  return partes.join(" ");
}

/**
 * Convierte un entero no negativo (hasta 999 999 999 999) a palabras en español.
 * Con `apocope = true` termina en "un"/"veintiún" (para usar antes de un sustantivo: "un quetzal").
 */
export function numeroALetras(n: number, apocope = false): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999_999) {
    throw new RangeError("Se espera un entero entre 0 y 999,999,999,999");
  }
  if (n === 0) return "cero";
  const millones = Math.floor(n / 1_000_000);
  const resto = n % 1_000_000;
  const partes: string[] = [];
  if (millones === 1) partes.push("un millón");
  else if (millones > 1) partes.push(`${apocopar(menorAMillon(millones))} millones`);
  if (resto > 0) partes.push(menorAMillon(resto));
  const texto = partes.join(" ");
  return apocope ? apocopar(texto) : texto;
}

export interface OpcionesLetras {
  /** "mayusculas" (por defecto, como en cheques y facturas) o "oracion". */
  estilo?: "mayusculas" | "oracion";
}

/**
 * Monto en letras al estilo de facturas y cheques guatemaltecos.
 * 1250.5 → "MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100"
 */
export function montoEnLetras(monto: number, opciones: OpcionesLetras = {}): string {
  validarMonto(monto);
  const centavosTotales = Math.round(monto * 100);
  const enteros = Math.floor(centavosTotales / 100);
  const centavos = centavosTotales % 100;
  const palabras = numeroALetras(enteros, true);
  const moneda = enteros === 1 ? "quetzal" : "quetzales";
  const de = /(millón|millones)$/.test(palabras) ? " de" : "";
  const texto = `${palabras}${de} ${moneda} con ${String(centavos).padStart(2, "0")}/100`;
  return opciones.estilo === "oracion"
    ? texto.charAt(0).toUpperCase() + texto.slice(1)
    : texto.toUpperCase();
}

/** La tasa es una fracción entre 0 y 1 (0.12 = 12%). */
function validarTasa(tasa: number) {
  if (typeof tasa !== "number" || !Number.isFinite(tasa) || tasa < 0 || tasa > 1) {
    throw new RangeError("La tasa debe ser un número entre 0 y 1 (p. ej. 0.12 para 12%)");
  }
}

function validarMonto(monto: number, permitirNegativo = false) {
  if (typeof monto !== "number" || !Number.isFinite(monto)) {
    throw new TypeError("El monto debe ser un número finito");
  }
  if (!permitirNegativo && monto < 0) {
    throw new RangeError("El monto no puede ser negativo");
  }
}
