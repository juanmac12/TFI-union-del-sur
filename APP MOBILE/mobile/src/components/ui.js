// Componentes de interfaz compartidos por todas las pantallas.
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { cerrarSesion, getUsuario } from '../services/api';
import { colors, radius, shadow } from '../theme';

// ── Pestañas inferiores según el rol ──────────────────────────────────────
export const TABS = {
  admin: [
    { ruta: 'Panel', label: 'Panel', icon: 'stats-chart' },
    { ruta: 'Categorias', label: 'Jugadores', icon: 'people' },
    { ruta: 'Cuotas', label: 'Cuotas', icon: 'wallet' },
    { ruta: 'Documentacion', label: 'Documentación', icon: 'document-text' },
  ],
  entrenador: [
    { ruta: 'EntrenadorInicio', label: 'Inicio', icon: 'home' },
    { ruta: 'Asistencia', label: 'Asistencia', icon: 'checkbox' },
    { ruta: 'Partidos', label: 'Partidos', icon: 'football' },
  ],
  familia: [
    { ruta: 'FamiliaInicio', label: 'Inicio', icon: 'home' },
    { ruta: 'EstadoCuenta', label: 'Cuenta', icon: 'wallet' },
    { ruta: 'FamiliaPartidos', label: 'Partidos', icon: 'football' },
    { ruta: 'Asistente', label: 'Asistente', icon: 'chatbubbles' },
  ],
};

function TabBar({ activa }) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const tabs = TABS[getUsuario()?.rol] || [];

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {tabs.map((t) => {
        const on = t.ruta === activa;
        return (
          <TouchableOpacity
            key={t.ruta}
            style={styles.tabItem}
            onPress={() => !on && navigation.reset({ index: 0, routes: [{ name: t.ruta }] })}
          >
            <Ionicons name={on ? t.icon : `${t.icon}-outline`} size={23} color={on ? colors.primary : colors.muted} />
            <Text style={[styles.tabLabel, on && styles.tabLabelOn]}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ── Pantalla base: encabezado violeta + contenido + pestañas ──────────────
// tab: ruta de la pestaña activa (si se pasa, se muestra la barra inferior)
// atras: muestra "‹ Volver" · derecha: botón de acción del encabezado
export function Screen({ titulo, subtitulo, tab, atras, derecha, scroll = true, onRefresh, refreshing = false, children }) {
  const navigation = useNavigation();

  const salir = async () => {
    await cerrarSesion();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const contenido = scroll ? (
    <ScrollView
      contentContainerStyle={styles.body}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} /> : undefined}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.flex}>{children}</View>
  );

  const tieneAtras = Boolean(atras);
  const contenidoDerecha = derecha ?? (tab ? (
    <TouchableOpacity
      onPress={salir}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="Cerrar sesión"
    >
      <Ionicons name="log-out-outline" size={22} color={colors.white} />
    </TouchableOpacity>
  ) : null);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        {tieneAtras ? (
          <View style={styles.headerSideLeft}>
            <TouchableOpacity
              style={styles.headerBackBtn}
              onPress={() => navigation.goBack()}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={typeof atras === 'string' ? atras : 'Volver'}
            >
              <Ionicons name="chevron-back" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.headerLink} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {typeof atras === 'string' ? atras : 'Volver'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
        <View style={[styles.headerCenter, !tieneAtras && styles.headerCenterLeft]}>
          <Text style={styles.headerTitle} numberOfLines={1}>{titulo}</Text>
          {!!subtitulo && <Text style={styles.headerSub} numberOfLines={1}>{subtitulo}</Text>}
        </View>
        {contenidoDerecha ? (
          <View style={styles.headerSideRight}>{contenidoDerecha}</View>
        ) : tieneAtras ? (
          <View style={styles.headerSideSpacer} />
        ) : null}
      </View>

      <KeyboardAvoidingView style={styles.contenido} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {contenido}
      </KeyboardAvoidingView>

      {tab ? <TabBar activa={tab} /> : null}
    </SafeAreaView>
  );
}

// Botón de acción compacto para el lado derecho del encabezado
export const HeaderBtn = ({ label, icon, onPress }) => {
  const esAlta = !icon && typeof label === 'string' && label.trim().startsWith('+');
  const icono = icon ?? (esAlta ? 'add' : null);
  const texto = esAlta ? label.replace(/^\+\s*/, '').trim() : label;

  return (
    <TouchableOpacity
      style={styles.headerBtn}
      onPress={onPress}
      activeOpacity={0.75}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {icono ? <Ionicons name={icono} size={16} color={colors.white} /> : null}
      <Text style={styles.headerBtnText} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {texto}
      </Text>
    </TouchableOpacity>
  );
};

// ── Bloques de contenido ──────────────────────────────────────────────────
export const Card = ({ children, style, onPress }) =>
  onPress ? (
    <TouchableOpacity style={[styles.card, style]} activeOpacity={0.75} onPress={onPress}>{children}</TouchableOpacity>
  ) : (
    <View style={[styles.card, style]}>{children}</View>
  );

export const Seccion = ({ children }) => <Text style={styles.seccion}>{children}</Text>;

export const Fila = ({ k, v, color }) => (
  <View style={styles.fila}>
    <Text style={styles.filaK}>{k}</Text>
    <Text style={[styles.filaV, color && { color }]}>{v}</Text>
  </View>
);

export const Cargando = () => (
  <View style={styles.centro}>
    <ActivityIndicator size="large" color={colors.primary} />
  </View>
);

export const Vacio = ({ texto, icono = 'file-tray-outline' }) => (
  <View style={styles.centro}>
    <Ionicons name={icono} size={34} color={colors.border} />
    <Text style={styles.vacio}>{texto}</Text>
  </View>
);

// Mensaje de error con botón para reintentar
export const ErrorCarga = ({ mensaje, onReintentar }) => (
  <View style={styles.centro}>
    <Ionicons name="cloud-offline-outline" size={34} color={colors.muted} />
    <Text style={styles.vacio}>{mensaje}</Text>
    {onReintentar && <Boton label="Reintentar" variante="secundario" onPress={onReintentar} style={{ marginTop: 12 }} />}
  </View>
);

// ── Badges de estado ──────────────────────────────────────────────────────
const TONOS = {
  ok: [colors.okSoft, colors.ok],
  warn: [colors.warnSoft, colors.warn],
  danger: [colors.dangerSoft, colors.danger],
  neutro: [colors.neutralSoft, colors.muted],
  club: [colors.primarySoft, colors.primary],
};

// Estado del backend -> [texto visible, tono]
const ESTADOS = {
  pagada: ['Pagada', 'ok'], pendiente: ['Pendiente', 'warn'], vencida: ['Vencida', 'danger'],
  vigente: ['Vigente', 'ok'], por_vencer: ['Por vencer', 'warn'], vencido: ['Vencido', 'danger'],
  sin_seguro: ['Sin seguro', 'danger'], sin_carnet: ['Sin carnet', 'danger'], activo: ['Activo', 'ok'],
  programado: ['Programado', 'club'], jugado: ['Jugado', 'ok'], suspendido: ['Suspendido', 'danger'],
  liga: ['Liga', 'club'], amistoso: ['Amistoso', 'neutro'],
};

export const Badge = ({ texto, tono = 'neutro' }) => {
  const [fondo, color] = TONOS[tono] || TONOS.neutro;
  return (
    <View style={[styles.badge, { backgroundColor: fondo }]}>
      <Text style={[styles.badgeText, { color }]}>{texto}</Text>
    </View>
  );
};

// prefijo: "Seguro" -> "Seguro: Vigente". Un carnet "pendiente" se muestra como "En trámite".
export const BadgeEstado = ({ estado, prefijo }) => {
  let [texto, tono] = ESTADOS[estado] || [estado, 'neutro'];
  if (prefijo === 'Carnet' && estado === 'pendiente') texto = 'En trámite';
  return <Badge texto={prefijo ? `${prefijo}: ${texto.toLowerCase()}` : texto} tono={tono} />;
};

// ── Formularios ───────────────────────────────────────────────────────────
export const Campo = ({ label, ...props }) => (
  <View style={styles.campo}>
    <Text style={styles.label}>{label}</Text>
    <TextInput style={styles.input} placeholderTextColor="#B9B4C4" {...props} />
  </View>
);

// Selector de una opción entre varias: opciones = [{ valor, label }]
export const Chips = ({ opciones, valor, onChange, scroll = false }) => {
  const items = opciones.map((o) => {
    const on = o.valor === valor;
    return (
      <TouchableOpacity key={String(o.valor)} style={[styles.chip, on && styles.chipOn]} onPress={() => onChange(o.valor)}>
        <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.label}</Text>
      </TouchableOpacity>
    );
  });
  return scroll ? (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>{items}</ScrollView>
  ) : (
    <View style={styles.chipsWrap}>{items}</View>
  );
};

// variante: primario | secundario | peligro
export const Boton = ({ label, onPress, variante = 'primario', cargando = false, disabled = false, icono, style }) => {
  const sec = variante === 'secundario';
  const pel = variante === 'peligro';
  const color = sec ? colors.primary : pel ? colors.danger : colors.white;
  return (
    <TouchableOpacity
      style={[styles.btn, sec && styles.btnSec, pel && styles.btnPel, (disabled || cargando) && styles.btnOff, style]}
      onPress={onPress}
      disabled={disabled || cargando}
      activeOpacity={0.8}
    >
      {cargando ? <ActivityIndicator color={color} /> : (
        <>
          {icono && <Ionicons name={icono} size={18} color={color} style={{ marginRight: 6 }} />}
          <Text style={[styles.btnText, { color }]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

// Indicador numérico del panel
export const Kpi = ({ valor, label, tono, onPress }) => {
  const color = tono ? TONOS[tono][1] : colors.text;
  return (
    <Card style={styles.kpi} onPress={onPress}>
      <Text style={[styles.kpiValor, { color }]} numberOfLines={1} adjustsFontSizeToFit>{valor}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </Card>
  );
};

// Círculo con iniciales
export const Avatar = ({ texto, size = 42 }) => (
  <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
    <Text style={styles.avatarText}>{texto}</Text>
  </View>
);

// Barra de progreso (0 a 100)
export const Barra = ({ porcentaje, color = colors.primary }) => (
  <View style={styles.barraFondo}>
    <View style={[styles.barraRelleno, { width: `${Math.max(0, Math.min(100, porcentaje))}%`, backgroundColor: color }]} />
  </View>
);

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  contenido: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.primary },

  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerSideLeft: { flexShrink: 0, justifyContent: 'center' },
  headerSideRight: { flexShrink: 0, justifyContent: 'center', alignItems: 'flex-end' },
  headerSideSpacer: { width: 56 },
  headerBackBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  headerCenter: { flex: 1, minWidth: 0, alignItems: 'center' },
  headerCenterLeft: { alignItems: 'flex-start' },
  headerTitle: { color: colors.white, fontSize: 18, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 1 },
  headerLink: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '500', includeFontPadding: false },
  headerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 34,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.34)',
    flexShrink: 0,
  },
  headerBtnText: { color: colors.white, fontSize: 13, fontWeight: '700', includeFontPadding: false },

  body: { padding: 16, paddingBottom: 32, backgroundColor: colors.bg, flexGrow: 1 },

  tabBar: { flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  tabItem: { flex: 1, alignItems: 'center' },
  tabLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
  tabLabelOn: { color: colors.primary, fontWeight: '700' },

  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, marginBottom: 12, ...shadow },
  seccion: { fontSize: 12, fontWeight: '700', color: colors.muted, letterSpacing: 0.6, marginTop: 6, marginBottom: 8, textTransform: 'uppercase' },

  fila: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  filaK: { color: colors.muted, fontSize: 14 },
  filaV: { color: colors.text, fontSize: 14, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },

  centro: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 24, flexGrow: 1, backgroundColor: colors.bg },
  vacio: { color: colors.muted, fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20 },

  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '700' },

  campo: { marginBottom: 10 },
  label: { fontSize: 12, color: colors.muted, marginBottom: 4, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.text, backgroundColor: colors.white },

  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chipsScroll: { gap: 8, paddingRight: 8 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text },
  chipTextOn: { color: colors.white, fontWeight: '700' },

  btn: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  btnSec: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.primary },
  btnPel: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.danger },
  btnOff: { opacity: 0.55 },
  btnText: { fontSize: 15, fontWeight: '700' },

  kpi: { flex: 1, marginBottom: 0, paddingVertical: 12 },
  kpiValor: { fontSize: 24, fontWeight: '800' },
  kpiLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },

  avatar: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: 14, fontWeight: '700' },

  barraFondo: { height: 8, borderRadius: 4, backgroundColor: colors.neutralSoft, overflow: 'hidden' },
  barraRelleno: { height: 8, borderRadius: 4 },

  // Utilidades de layout usadas en varias pantallas
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gap: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  titulo: { fontSize: 16, fontWeight: '700', color: colors.text },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  separador: { height: 1, backgroundColor: colors.border, marginVertical: 10 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  itemBorde: { borderTopWidth: 1, borderTopColor: colors.border },
  nota: { fontSize: 12, color: colors.muted, lineHeight: 18, marginBottom: 12 },
});
