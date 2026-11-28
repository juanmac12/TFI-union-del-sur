// E4 — Cargar resultado y goleadores. Solo pueden figurar jugadores habilitados (seguro vigente + carnet activo).
import { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BadgeEstado, Boton, Card, Cargando, ErrorCarga, Screen, Seccion, styles as ui } from '../../components/ui';
import { partidosService } from '../../services/api';
import { colors } from '../../theme';
import { fmtFechaLarga } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

// Contador con botones − y +
const Contador = ({ valor, onChange, chico = false }) => (
  <View style={ui.row}>
    <TouchableOpacity hitSlop={8} onPress={() => onChange(Math.max(0, valor - 1))}>
      <Ionicons name="remove-circle-outline" size={chico ? 26 : 34} color={valor > 0 ? colors.primary : colors.border} />
    </TouchableOpacity>
    <Text style={{ fontSize: chico ? 17 : 30, fontWeight: '800', color: colors.text, minWidth: chico ? 28 : 44, textAlign: 'center' }}>{valor}</Text>
    <TouchableOpacity hitSlop={8} onPress={() => onChange(valor + 1)}>
      <Ionicons name="add-circle-outline" size={chico ? 26 : 34} color={colors.primary} />
    </TouchableOpacity>
  </View>
);

export default function ResultadoScreen({ route, navigation }) {
  const { partidoId } = route.params;
  const [local, setLocal] = useState(0);
  const [visitante, setVisitante] = useState(0);
  const [goles, setGoles] = useState({});   // jugadorId -> cantidad
  const [guardando, setGuardando] = useState(false);

  const { data, error, cargando, recargar } = useCarga(async () => {
    const [partido, plantel] = await Promise.all([partidosService.getById(partidoId), partidosService.getPlantel(partidoId)]);
    setLocal(partido.resultadoLocal ?? 0);
    setVisitante(partido.resultadoVisitante ?? 0);
    setGoles(Object.fromEntries((partido.goleadores ?? []).map((g) => [g.jugadorId, g.cantidad])));
    return { partido, plantel };
  }, [partidoId]);

  if (cargando) return <Screen titulo="Resultado" atras><Cargando /></Screen>;
  if (error) return <Screen titulo="Resultado" atras><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const { partido: p, plantel } = data;
  const esLocal = p.lugar === 'local';
  const golesPropios = esLocal ? local : visitante;
  const golesAsignados = Object.values(goles).reduce((a, b) => a + b, 0);
  const noHabilitados = plantel.filter((j) => !j.habilitado);

  const guardar = async () => {
    if (golesAsignados > golesPropios) {
      return Alert.alert('Revisá los goleadores', `Asignaste ${golesAsignados} goles pero el equipo hizo ${golesPropios}.`);
    }
    setGuardando(true);
    try {
      const goleadores = Object.entries(goles).filter(([, c]) => c > 0).map(([id, c]) => ({ jugadorId: Number(id), cantidad: c }));
      await partidosService.cargarResultado(partidoId, { local, visitante, goleadores });
      navigation.goBack();
    } catch (e) {
      Alert.alert('No se pudo guardar', e.message);
    } finally {
      setGuardando(false);
    }
  };

  const suspender = () => {
    Alert.alert('Suspender partido', '¿Marcar este partido como suspendido?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Suspender', style: 'destructive',
        onPress: async () => {
          try {
            await partidosService.suspender(partidoId);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  return (
    <Screen titulo={p.estado === 'jugado' ? 'Editar resultado' : 'Cargar resultado'} subtitulo={p.categoriaNombre} atras>
      <Card>
        <View style={ui.rowBetween}>
          <Text style={ui.sub}>{fmtFechaLarga(p.fecha)} · {p.hora}</Text>
          <BadgeEstado estado={p.tipo} />
        </View>
        <View style={[ui.rowBetween, { marginTop: 14 }]}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[ui.titulo, { textAlign: 'center', marginBottom: 8 }]} numberOfLines={2}>{esLocal ? 'Unión del Sur' : p.rival}</Text>
            <Contador valor={local} onChange={setLocal} />
            <Text style={ui.sub}>Local</Text>
          </View>
          <Text style={{ fontSize: 22, color: colors.muted, marginHorizontal: 6 }}>–</Text>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[ui.titulo, { textAlign: 'center', marginBottom: 8 }]} numberOfLines={2}>{esLocal ? p.rival : 'Unión del Sur'}</Text>
            <Contador valor={visitante} onChange={setVisitante} />
            <Text style={ui.sub}>Visitante</Text>
          </View>
        </View>
      </Card>

      <View style={ui.rowBetween}>
        <Seccion>Goleadores</Seccion>
        <Text style={[ui.sub, { color: golesAsignados > golesPropios ? colors.danger : colors.muted }]}>
          {golesAsignados} de {golesPropios} goles asignados
        </Text>
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {plantel.length === 0 && <Text style={[ui.sub, { paddingVertical: 10 }]}>La categoría no tiene jugadores.</Text>}
        {plantel.map((j, i) => (
          <View key={j.jugadorId} style={[ui.item, i > 0 && ui.itemBorde, !j.habilitado && { opacity: 0.55 }]}>
            <View style={{ flex: 1 }}>
              <Text style={ui.titulo}>{j.jugadorNombre}</Text>
              {!j.habilitado && <Text style={[ui.sub, { color: colors.danger }]}>No habilitado: {j.motivoBloqueo}</Text>}
            </View>
            {j.habilitado
              ? <Contador chico valor={goles[j.jugadorId] ?? 0} onChange={(v) => setGoles((g) => ({ ...g, [j.jugadorId]: v }))} />
              : <Ionicons name="lock-closed-outline" size={20} color={colors.danger} />}
          </View>
        ))}
      </Card>

      {noHabilitados.length > 0 && (
        <Text style={ui.nota}>
          {noHabilitados.length} jugador(es) no están habilitados para jugar por falta de seguro vigente o carnet activo. Avisale a Administración para regularizarlos.
        </Text>
      )}

      <Boton label="Guardar resultado" icono="save-outline" onPress={guardar} cargando={guardando} />
      {p.estado === 'programado' && <Boton label="Suspender partido" variante="peligro" onPress={suspender} style={{ marginTop: 10 }} />}
    </Screen>
  );
}
