/**
 * Validación del NIT (Número de Identificación Tributaria) de Guatemala, emitido por la SAT.
 *
 * Algoritmo módulo 11: cada dígito del cuerpo se multiplica por un peso que inicia en 2
 * desde la derecha; el dígito verificador es (11 - suma % 11) % 11, donde 10 se escribe "K".
 */

export interface ResultadoNit {
  valido: boolean;
  /** NIT normalizado, sin guiones ni espacios y en mayúsculas (p. ej. "576937K"). */
  normalizado: string;
  /** NIT con guion antes del verificador (p. ej. "576937-K"). */
  formateado: string | null;
  /** true cuando el valor es "CF" (Consumidor Final). */
  consumidorFinal: boolean;
  /** Dígito verificador esperado según el cuerpo del NIT. */
  verificadorEsperado: string | null;
  motivo?: string;
}

export function normalizarNit(nit: string): string {
  return String(nit ?? "").toUpperCase().replace(/[\s\-.]/g, "");
}

/** Calcula el dígito verificador ("0"-"9" o "K") para el cuerpo numérico de un NIT. */
export function calcularVerificadorNit(cuerpo: string): string {
  if (!/^\d+$/.test(cuerpo)) {
    throw new Error("El cuerpo del NIT debe contener solo dígitos");
  }
  let suma = 0;
  const n = cuerpo.length;
  for (let i = 0; i < n; i++) {
    suma += Number(cuerpo[i]) * (n - i + 1);
  }
  const resultado = (11 - (suma % 11)) % 11;
  return resultado === 10 ? "K" : String(resultado);
}

export function validarNit(nit: string): ResultadoNit {
  const normalizado = normalizarNit(nit);
  const base = { normalizado, consumidorFinal: false, formateado: null, verificadorEsperado: null };

  if (normalizado === "CF") {
    return { ...base, valido: true, consumidorFinal: true, formateado: "CF" };
  }
  if (normalizado.length < 2) {
    return { ...base, valido: false, motivo: "El NIT es demasiado corto" };
  }
  if (!/^\d+[\dK]$/.test(normalizado)) {
    return { ...base, valido: false, motivo: "Formato inválido: se esperan dígitos y un verificador (0-9 o K)" };
  }

  const cuerpo = normalizado.slice(0, -1);
  const verificador = normalizado.slice(-1);
  const esperado = calcularVerificadorNit(cuerpo);
  const formateado = `${cuerpo}-${verificador}`;

  if (esperado !== verificador) {
    return {
      ...base,
      valido: false,
      formateado,
      verificadorEsperado: esperado,
      motivo: `Dígito verificador incorrecto: se esperaba ${esperado}`,
    };
  }
  return { ...base, valido: true, formateado, verificadorEsperado: esperado };
}
