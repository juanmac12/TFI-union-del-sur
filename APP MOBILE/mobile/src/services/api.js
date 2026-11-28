import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNavigationContainerRef } from '@react-navigation/native';

// Dirección del backend. En un teléfono con Expo Go tiene que ser la IP de la PC en la red WiFi
// (no "localhost"). Se puede cambiar desde la pantalla de Login → "Servidor", sin tocar el código.
// Emulador Android: http://10.0.2.2:5089
const SERVIDOR_POR_DEFECTO = 'http://192.168.0.118:5089';
const TIMEOUT_MS = 10000;

let baseUrl = SERVIDOR_POR_DEFECTO;
let usuarioActual = null;

export const navigationRef = createNavigationContainerRef();

// ── Sesión ────────────────────────────────────────────────────────────────
export const getServidor = () => baseUrl;

export async function setServidor(url) {
  baseUrl = url.trim().replace(/\/+$/, '') || SERVIDOR_POR_DEFECTO;
  await AsyncStorage.setItem('servidor', baseUrl);
}

export const getUsuario = () => usuarioActual;

// Pantalla inicial de cada rol
export const inicioDeRol = (rol) =>
  rol === 'admin' ? 'Panel' : rol === 'entrenador' ? 'EntrenadorInicio' : 'FamiliaInicio';

// Se llama una vez al abrir la app: recupera servidor y sesión guardados.
export async function cargarSesion() {
  const [[, servidor], [, token], [, usuario]] = await AsyncStorage.multiGet(['servidor', 'token', 'usuario']);
  if (servidor) baseUrl = servidor;
  usuarioActual = token && usuario ? JSON.parse(usuario) : null;
  return usuarioActual;
}

export async function cerrarSesion() {
  usuarioActual = null;
  await AsyncStorage.multiRemove(['token', 'usuario']);
}

// ── Cliente HTTP ──────────────────────────────────────────────────────────
async function request(method, path, body) {
  const token = await AsyncStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res;
  try {
    res = await fetch(`${baseUrl}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new Error(`No se pudo conectar con el servidor (${baseUrl}). Revisá que el backend esté encendido y la dirección sea correcta.`);
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 401 && path !== '/auth/login') {
    await cerrarSesion();
    if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] });
    throw new Error('La sesión venció. Volvé a ingresar.');
  }
  if (res.status === 204) return null;

  const texto = await res.text();
  let data = null;
  try {
    data = texto ? JSON.parse(texto) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const porDefecto = res.status === 403 ? 'No tenés permiso para hacer esto' : `Error ${res.status}`;
    throw new Error(data?.message || porDefecto);
  }
  return data;
}

// Arma "?a=1&b=2" salteando los valores vacíos
const query = (params = {}) => {
  const partes = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return partes.length ? `?${partes.join('&')}` : '';
};

export const api = {
  get: (path, params) => request('GET', path + query(params)),
  post: (path, body) => request('POST', path, body ?? {}),
  put: (path, body) => request('PUT', path, body ?? {}),
  del: (path) => request('DELETE', path),
};

// ── Servicios por módulo ──────────────────────────────────────────────────
export const authService = {
  login: async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    usuarioActual = { id: data.id, nombre: data.nombre, rol: data.rol, email: data.email };
    await AsyncStorage.multiSet([['token', data.token], ['usuario', JSON.stringify(usuarioActual)]]);
    return usuarioActual;
  },
  logout: cerrarSesion,
};

export const categoriasService = {
  getAll: () => api.get('/categorias'),
  crear: (payload) => api.post('/categorias', payload),
  actualizar: (id, payload) => api.put(`/categorias/${id}`, payload),
  eliminar: (id) => api.del(`/categorias/${id}`),
};

export const usuariosService = {
  getEntrenadores: () => api.get('/usuarios', { rol: 'entrenador' }),
};

export const jugadoresService = {
  getAll: (params) => api.get('/jugadores', params),
  getPorCategoria: (categoriaId) => api.get('/jugadores', { categoriaId }),
  getById: (id) => api.get(`/jugadores/${id}`),
  getGrupos: (busqueda = '') => api.get('/jugadores/grupos', { busqueda }),
  crear: (payload) => api.post('/jugadores', payload),
  actualizar: (id, payload) => api.put(`/jugadores/${id}`, payload),
  eliminar: (id) => api.del(`/jugadores/${id}`),
};

export const cuotasService = {
  getAll: (params) => api.get('/cuotas', params),
  generar: (mes, anio, monto) => api.post('/cuotas/generar', { mes, anio, monto: monto || null }),
  pagar: (id, monto, metodo) => api.post(`/cuotas/${id}/pagar`, { monto, metodo }),
  anularPago: (id) => api.post(`/cuotas/${id}/anular-pago`),
};

export const documentacionService = {
  get: (params) => api.get('/documentacion', params),
  guardarSeguro: (id, payload) => (id ? api.put(`/seguros/${id}`, payload) : api.post('/seguros', payload)),
  guardarCarnet: (id, payload) => (id ? api.put(`/carnets/${id}`, payload) : api.post('/carnets', payload)),
};

export const asistenciaService = {
  getDia: (categoriaId, fecha) => api.get('/asistencia', { categoriaId, fecha }),
  guardar: (categoriaId, fecha, registros) => api.post('/asistencia', { categoriaId, fecha, registros }),
  getResumen: (categoriaId) => api.get('/asistencia/resumen', { categoriaId }),
  getFechas: (categoriaId) => api.get('/asistencia/fechas', { categoriaId }),
};

export const partidosService = {
  getAll: (params) => api.get('/partidos', params),
  getById: (id) => api.get(`/partidos/${id}`),
  getPlantel: (id) => api.get(`/partidos/${id}/plantel`),
  crear: (payload) => api.post('/partidos', payload),
  actualizar: (id, payload) => api.put(`/partidos/${id}`, payload),
  cargarResultado: (id, payload) => api.put(`/partidos/${id}/resultado`, payload),
  suspender: (id) => api.put(`/partidos/${id}/suspender`),
};

export const reportesService = {
  dashboard: () => api.get('/reportes/dashboard'),
  morosidad: () => api.get('/reportes/morosidad'),
  asistencia: () => api.get('/reportes/asistencia'),
  deportivo: () => api.get('/reportes/deportivo'),
};

export const familiaService = {
  resumen: () => api.get('/familia/resumen'),
};

export const iaService = {
  recordatorio: (tipo, jugadorIds) => api.post('/ia/recordatorio', { tipo, jugadorIds }),
  chat: (pregunta, historial) => api.post('/ia/chat', { pregunta, historial }),
};
