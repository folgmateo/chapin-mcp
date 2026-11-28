/** Los 22 departamentos de Guatemala con su código (usado en el CUI del DPI), cabecera y número de municipios. */

export interface Departamento {
  codigo: string;
  nombre: string;
  cabecera: string;
  municipios: number;
}

export const DEPARTAMENTOS: readonly Departamento[] = Object.freeze([
  { codigo: "01", nombre: "Guatemala", cabecera: "Guatemala", municipios: 17 },
  { codigo: "02", nombre: "El Progreso", cabecera: "Guastatoya", municipios: 8 },
  { codigo: "03", nombre: "Sacatepéquez", cabecera: "Antigua Guatemala", municipios: 16 },
  { codigo: "04", nombre: "Chimaltenango", cabecera: "Chimaltenango", municipios: 16 },
  { codigo: "05", nombre: "Escuintla", cabecera: "Escuintla", municipios: 14 },
  { codigo: "06", nombre: "Santa Rosa", cabecera: "Cuilapa", municipios: 14 },
  { codigo: "07", nombre: "Sololá", cabecera: "Sololá", municipios: 19 },
  { codigo: "08", nombre: "Totonicapán", cabecera: "Totonicapán", municipios: 8 },
  { codigo: "09", nombre: "Quetzaltenango", cabecera: "Quetzaltenango", municipios: 24 },
  { codigo: "10", nombre: "Suchitepéquez", cabecera: "Mazatenango", municipios: 21 },
  { codigo: "11", nombre: "Retalhuleu", cabecera: "Retalhuleu", municipios: 9 },
  { codigo: "12", nombre: "San Marcos", cabecera: "San Marcos", municipios: 30 },
  { codigo: "13", nombre: "Huehuetenango", cabecera: "Huehuetenango", municipios: 33 },
  { codigo: "14", nombre: "Quiché", cabecera: "Santa Cruz del Quiché", municipios: 21 },
  { codigo: "15", nombre: "Baja Verapaz", cabecera: "Salamá", municipios: 8 },
  { codigo: "16", nombre: "Alta Verapaz", cabecera: "Cobán", municipios: 17 },
  { codigo: "17", nombre: "Petén", cabecera: "Flores", municipios: 14 },
  { codigo: "18", nombre: "Izabal", cabecera: "Puerto Barrios", municipios: 5 },
  { codigo: "19", nombre: "Zacapa", cabecera: "Zacapa", municipios: 11 },
  { codigo: "20", nombre: "Chiquimula", cabecera: "Chiquimula", municipios: 11 },
  { codigo: "21", nombre: "Jalapa", cabecera: "Jalapa", municipios: 7 },
  { codigo: "22", nombre: "Jutiapa", cabecera: "Jutiapa", municipios: 17 },
].map((d) => Object.freeze(d)));

const sinTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Busca un departamento por código ("1", "01") o por nombre (sin importar tildes ni mayúsculas). */
export function buscarDepartamento(consulta: string | number): Departamento | undefined {
  const q = String(consulta).trim();
  if (/^\d{1,2}$/.test(q)) {
    const codigo = q.padStart(2, "0");
    return DEPARTAMENTOS.find((d) => d.codigo === codigo);
  }
  const n = sinTildes(q);
  return DEPARTAMENTOS.find((d) => sinTildes(d.nombre) === n || sinTildes(d.cabecera) === n);
}
