// A1 — Panel de reportes
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Barra, Card, Cargando, ErrorCarga, Kpi, Screen, Seccion, styles as ui } from '../../components/ui';
import { getUsuario, reportesService } from '../../services/api';
import { colors } from '../../theme';
import { desenlace, fmtFecha, fmtFechaLarga, fmtPeso, textoResultado } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

const ATAJOS = [
  { ruta: 'RecordatorioIA', label: 'Recordatorio IA', icon: 'sparkles-outline' },
  { ruta: 'Partidos', label: 'Partidos', icon: 'football-outline' },
  { ruta: 'Asistencia', label: 'Asistencia', icon: 'checkbox-outline' },
];

const TONO_RESULTADO = { G: 'ok', E: 'neutro', P: 'danger' };

export default function PanelScreen({ navigation }) {
  const { data, error, cargando, refrescando, recargar } = useCarga(async () => {
    const [panel, deportivo, asistencia] = await Promise.all([
      reportesService.dashboard(), reportesService.deportivo(), reportesService.asistencia(),
    ]);
    return { panel, deportivo, asistencia };
  });

  if (cargando) return <Screen titulo="Panel" tab="Panel"><Cargando /></Screen>;
  if (error) return <Screen titulo="Panel" tab="Panel"><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const { panel: p, deportivo, asistencia } = data;

  return (
    <Screen titulo="Panel" subtitulo={`Hola, ${getUsuario()?.nombre ?? ''}`} tab="Panel" onRefresh={recargar} refreshing={refrescando}>
      <View style={ui.gap}>
        <Kpi valor={p.totalJugadores} label={`Jugadores · ${p.totalCategorias} categorías`} onPress={() => navigation.navigate('Categorias')} />
        <Kpi valor={`${Number(p.asistenciaPromedio ?? 0)}%`} label="Asistencia promedio" />
      </View>
      <View style={ui.gap}>
        <Kpi valor={p.cuotasPendientes} label={`Cuotas impagas · ${fmtPeso(p.deudaTotal)}`} tono={p.cuotasPendientes > 0 ? 'danger' : 'ok'}
          onPress={() => navigation.navigate('Cuotas')} />
        <Kpi valor={fmtPeso(p.recaudadoMes)} label="Recaudado este mes" tono="ok" />
      </View>
      <View style={ui.gap}>
        <Kpi valor={p.noHabilitados} label="No habilitados para jugar" tono={p.noHabilitados > 0 ? 'danger' : 'ok'}
          onPress={() => navigation.navigate('Documentacion')} />
        <Kpi valor={p.segurosPorVencer} label="Seguros por vencer (15 días)" tono={p.segurosPorVencer > 0 ? 'warn' : 'ok'}
          onPress={() => navigation.navigate('Documentacion')} />
      </View>

      <View style={ui.gap}>
        {ATAJOS.map((a) => (
          <TouchableOpacity key={a.ruta} style={{ flex: 1, alignItems: 'center', backgroundColor: colors.primarySoft, borderRadius: 14, paddingVertical: 12 }}
            onPress={() => navigation.navigate(a.ruta)}>
            <Ionicons name={a.icon} size={22} color={colors.primary} />
            <Text style={{ fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 4 }}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Seccion>Próximo partido</Seccion>
      <Card>
        {p.proximoPartido ? (
          <>
            <Text style={ui.titulo}>{p.proximoPartido.categoria} vs {p.proximoPartido.rival}</Text>
            <Text style={ui.sub}>
              {fmtFechaLarga(p.proximoPartido.fecha)} · {p.proximoPartido.hora} · {p.proximoPartido.lugar === 'local' ? 'Local' : 'Visitante'}
            </Text>
          </>
        ) : <Text style={ui.sub}>No hay partidos programados.</Text>}
      </Card>

      <Seccion>Morosidad por categoría</Seccion>
      <Card>
        {p.morosidadPorCategoria.map((m) => {
          const pct = m.totalJugadores ? Math.round((m.morosos * 100) / m.totalJugadores) : 0;
          return (
            <View key={m.categoria} style={{ marginBottom: 10 }}>
              <View style={ui.rowBetween}>
                <Text style={{ fontSize: 14, color: colors.text, fontWeight: '600' }}>{m.categoria}</Text>
                <Text style={ui.sub}>{m.morosos} de {m.totalJugadores} con deuda</Text>
              </View>
              <View style={{ marginTop: 5 }}><Barra porcentaje={pct} color={pct > 50 ? colors.danger : colors.warn} /></View>
            </View>
          );
        })}
      </Card>

      <Seccion>Asistencia por categoría</Seccion>
      <Card>
        {asistencia.map((a) => (
          <View key={a.categoria} style={{ marginBottom: 10 }}>
            <View style={ui.rowBetween}>
              <Text style={{ fontSize: 14, color: colors.text, fontWeight: '600' }}>{a.categoria}</Text>
              <Text style={ui.sub}>{Number(a.porcentaje)}% · {a.entrenamientos} entrenamientos</Text>
            </View>
            <View style={{ marginTop: 5 }}><Barra porcentaje={Number(a.porcentaje)} /></View>
          </View>
        ))}
      </Card>

      <Seccion>Últimos resultados</Seccion>
      <Card>
        {p.ultimosPartidos.length === 0 && <Text style={ui.sub}>Todavía no hay partidos jugados.</Text>}
        {p.ultimosPartidos.map((r, i) => {
          const partido = { lugar: r.lugar, rival: r.rival, resultadoLocal: r.local, resultadoVisitante: r.visitante };
          const d = desenlace(partido);
          return (
            <View key={i} style={[ui.item, i > 0 && ui.itemBorde]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, color: colors.text, fontWeight: '600' }}>{textoResultado(partido)}</Text>
                <Text style={ui.sub}>{r.categoria} · {fmtFecha(r.fecha)}</Text>
              </View>
              <Badge texto={d} tono={TONO_RESULTADO[d]} />
            </View>
          );
        })}
      </Card>

      <Seccion>Goleadores del club</Seccion>
      <Card>
        {deportivo.goleadores.length === 0 && <Text style={ui.sub}>Sin goles registrados.</Text>}
        {deportivo.goleadores.slice(0, 5).map((g, i) => (
          <View key={i} style={[ui.rowBetween, { paddingVertical: 6 }]}>
            <Text style={{ fontSize: 14, color: colors.text }}>{i + 1}. {g.jugador} <Text style={{ color: colors.muted }}>· {g.categoria}</Text></Text>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.primary }}>{g.goles}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
