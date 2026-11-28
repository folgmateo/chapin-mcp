/**
 * Validación del CUI (Código Único de Identificación) del DPI de Guatemala, emitido por el RENAP.
 *
 * Estructura de 13 dígitos: NNNNNNNN V DD MM
 *  - NNNNNNNN: número correlativo (8 dígitos)
 *  - V: dígito verificador (módulo 11 con pesos 2..9)
 *  - DD: código del departamento (01-22)
 *  - MM: código del municipio dentro del departamento
 */
import { DEPARTAMENTOS, type Departamento } from "./geo.js";

export interface ResultadoCui {
  valido: boolean;
  normalizado: string;
  /** Formato impreso en el DPI: "NNNN NNNNN NNNN". */
  formateado: string | null;
  departamento: Departamento | null;
  codigoMunicipio: string | null;
  motivo?: string;
}

export function normalizarCui(cui: string): string {
  return String(cui ?? "").replace(/[\s\-.]/g, "");
}

export function validarCui(cui: string): ResultadoCui {
  const normalizado = normalizarCui(cui);
  const invalido = (motivo: string, extra: Partial<ResultadoCui> = {}): ResultadoCui => ({
    valido: false,
    normalizado,
    formateado: null,
    departamento: null,
    codigoMunicipio: null,
    motivo,
    ...extra,
  });

  if (!/^\d{13}$/.test(normalizado)) {
    return invalido("El CUI debe tener exactamente 13 dígitos");
  }

  const numero = normalizado.slice(0, 8);
  const verificador = Number(normalizado[8]);
  const codDepto = normalizado.slice(9, 11);
  const codMuni = normalizado.slice(11, 13);
  const formateado = `${normalizado.slice(0, 4)} ${normalizado.slice(4, 9)} ${normalizado.slice(9)}`;

  const departamento = DEPARTAMENTOS.find((d) => d.codigo === codDepto) ?? null;
  if (!departamento) {
    return invalido(`Código de departamento inválido: ${codDepto}`, { formateado });
  }
  const muni = Number(codMuni);
  if (muni < 1 || muni > departamento.municipios) {
    return invalido(
      `Código de municipio inválido para ${departamento.nombre}: ${codMuni} (máximo ${departamento.municipios})`,
      { formateado, departamento },
    );
  }

  let suma = 0;
  for (let i = 0; i < 8; i++) suma += Number(numero[i]) * (i + 2);
  if (suma % 11 !== verificador) {
    return invalido("Dígito verificador incorrecto", { formateado, departamento, codigoMunicipio: codMuni });
  }

  return { valido: true, normalizado, formateado, departamento, codigoMunicipio: codMuni };
}
