/** Normalización de teléfonos de Guatemala (+502) y enlaces de WhatsApp (wa.me). */

export interface ResultadoTelefono {
  valido: boolean;
  /** Formato internacional E.164, p. ej. "+50255551234". */
  e164: string | null;
  /** Formato local habitual, p. ej. "5555-1234". */
  nacional: string | null;
  /** Por el primer dígito: 3, 4 y 5 son móviles; 2, 6 y 7 son fijos. */
  tipo: "movil" | "fijo" | null;
  motivo?: string;
}

export function normalizarTelefono(telefono: string): ResultadoTelefono {
  let digitos = String(telefono ?? "").replace(/\D/g, "");
  if (digitos.length === 11 && digitos.startsWith("502")) digitos = digitos.slice(3);
  else if (digitos.length === 13 && digitos.startsWith("00502")) digitos = digitos.slice(5);

  if (!/^\d{8}$/.test(digitos)) {
    return { valido: false, e164: null, nacional: null, tipo: null, motivo: "Se esperan 8 dígitos (con o sin +502)" };
  }
  const primero = digitos[0];
  let tipo: ResultadoTelefono["tipo"] = null;
  if ("345".includes(primero)) tipo = "movil";
  else if ("267".includes(primero)) tipo = "fijo";
  else {
    return { valido: false, e164: null, nacional: null, tipo: null, motivo: `Ningún número de Guatemala inicia con ${primero}` };
  }
  return { valido: true, e164: `+502${digitos}`, nacional: `${digitos.slice(0, 4)}-${digitos.slice(4)}`, tipo };
}

/** Crea un enlace https://wa.me/ para abrir un chat de WhatsApp con un mensaje opcional. */
export function enlaceWhatsApp(telefono: string, mensaje?: string): string {
  const r = normalizarTelefono(telefono);
  if (!r.valido || !r.e164) throw new Error(r.motivo ?? "Teléfono inválido");
  const base = `https://wa.me/${r.e164.slice(1)}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}
