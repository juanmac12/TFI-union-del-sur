// Formateo de fechas y montos. Las fechas viajan como ISO (yyyy-mm-dd) y se muestran DD/MM/AAAA.

export const MESES = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto',
  'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const dos = (n) => String(n).padStart(2, '0');

// Date -> yyyy-mm-dd en hora local (toISOString usaría UTC y puede correr el día)
export const aIso = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;

export const hoyIso = () => aIso(new Date());

// yyyy-mm-dd(...) -> Date local a medianoche
export const deIso = (iso) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const sumarDias = (iso, dias) => {
  const d = deIso(iso);
  d.setDate(d.getDate() + dias);
  return aIso(d);
};

// ISO -> DD/MM/AAAA
export const fmtFecha = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—');

// ISO -> "Sábado 14/11"
export const fmtFechaLarga = (iso) => {
  if (!iso) return '—';
  const d = deIso(iso);
  return `${DIAS[d.getDay()]} ${dos(d.getDate())}/${dos(d.getMonth() + 1)}`;
};

// DD/MM/AAAA -> yyyy-mm-dd (o null si es inválida)
export const fechaAIso = (txt) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((txt || '').trim());
  if (!m) return null;
  const [, d, mo, y] = m;
  const dt = new Date(Number(y), Number(mo) - 1, Number(d));
  if (dt.getFullYear() !== Number(y) || dt.getMonth() !== Number(mo) - 1 || dt.getDate() !== Number(d)) return null;
  return `${y}-${mo}-${d}`;
};

// Inserta las barras mientras se escribe una fecha
export const mascaraFecha = (txt) => {
  const n = txt.replace(/\D/g, '').slice(0, 8);
  if (n.length <= 2) return n;
  if (n.length <= 4) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
};

// Inserta los dos puntos mientras se escribe una hora (HH:MM)
export const mascaraHora = (txt) => {
  const n = txt.replace(/\D/g, '').slice(0, 4);
  return n.length <= 2 ? n : `${n.slice(0, 2)}:${n.slice(2)}`;
};

export const horaValida = (txt) => /^([01]\d|2[0-3]):[0-5]\d$/.test(txt || '');

// 15000 -> "$ 15.000" (sin depender de Intl, que en Android puede no traer es-AR)
export const fmtPeso = (n) => {
  if (n === null || n === undefined) return '—';
  const entero = Math.round(Number(n));
  const signo = entero < 0 ? '-' : '';
  return `${signo}$ ${String(Math.abs(entero)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
};

export const periodo = (mes, anio) => `${MESES[mes]} ${anio}`;

export const calcularEdad = (fechaNacimiento) => {
  const hoy = new Date();
  const nac = deIso(fechaNacimiento);
  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
  return edad;
};

export const iniciales = (nombre, apellido) => `${nombre?.[0] ?? ''}${apellido?.[0] ?? ''}`.toUpperCase();

// "Unión del Sur 2 - 1 Sarmiento" respetando quién fue local
export const textoResultado = (p) =>
  p.lugar === 'local'
    ? `Unión del Sur ${p.resultadoLocal} - ${p.resultadoVisitante} ${p.rival}`
    : `${p.rival} ${p.resultadoLocal} - ${p.resultadoVisitante} Unión del Sur`;

// 'G' | 'E' | 'P' desde el punto de vista del club
export const desenlace = (p) => {
  const propios = p.lugar === 'local' ? p.resultadoLocal : p.resultadoVisitante;
  const rival = p.lugar === 'local' ? p.resultadoVisitante : p.resultadoLocal;
  return propios > rival ? 'G' : propios < rival ? 'P' : 'E';
};
