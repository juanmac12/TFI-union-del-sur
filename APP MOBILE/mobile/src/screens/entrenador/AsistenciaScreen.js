// E2 — Tomar asistencia (entrenador: pestaña · administración: desde el Panel)
import { useEffect, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Boton, Card, Cargando, Chips, ErrorCarga, Screen, Vacio, styles as ui } from '../../components/ui';
import { asistenciaService, categoriasService, getUsuario } from '../../services/api';
import { colors } from '../../theme';
import { fmtFechaLarga, hoyIso, sumarDias } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

export default function AsistenciaScreen({ route }) {
  const esEntrenador = getUsuario()?.rol === 'entrenador';
  const hoy = hoyIso();

  const [categoriaId, setCategoriaId] = useState(route.params?.categoriaId ?? null);
  const [fecha, setFecha] = useState(hoy);
  const [presentes, setPresentes] = useState({});   // jugadorId -> true/false
  const [modificado, setModificado] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const { data: categorias, error: errorCats } = useCarga(() => categoriasService.getAll());

  // Si no vino una categoría elegida, se toma la primera
  useEffect(() => {
    if (!categoriaId && categorias?.length) setCategoriaId(categorias[0].id);
  }, [categorias, categoriaId]);

  const { data, error, cargando, recargar } = useCarga(async () => {
    if (!categoriaId) return null;
    const [dia, resumen] = await Promise.all([
      asistenciaService.getDia(categoriaId, fecha),
      asistenciaService.getResumen(categoriaId),
    ]);
    const mapa = {};
    dia.forEach((r) => { mapa[r.jugadorId] = r.presente === true; });
    setPresentes(mapa);
    setModificado(false);
    return {
      jugadores: dia,
      yaTomada: dia.some((r) => r.presente !== null),
      porcentajes: Object.fromEntries(resumen.map((r) => [r.jugadorId, r.porcentaje])),
    };
  }, [categoriaId, fecha]);

  const marcar = (id, valor) => {
    setPresentes((p) => ({ ...p, [id]: valor }));
    setModificado(true);
  };

  const marcarTodos = (valor) => {
    setPresentes(Object.fromEntries((data?.jugadores ?? []).map((j) => [j.jugadorId, valor])));
    setModificado(true);
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      const registros = data.jugadores.map((j) => ({ jugadorId: j.jugadorId, presente: !!presentes[j.jugadorId] }));
      const res = await asistenciaService.guardar(categoriaId, fecha, registros);
      Alert.alert('Asistencia', res.message);
      recargar();
    } catch (e) {
      Alert.alert('No se pudo guardar', e.message);
    } finally {
      setGuardando(false);
    }
  };

  const jugadores = data?.jugadores ?? [];
  const cantPresentes = jugadores.filter((j) => presentes[j.jugadorId]).length;

  return (
    <Screen titulo="Asistencia" subtitulo="Entrenamiento del día" tab={esEntrenador ? 'Asistencia' : undefined} atras={!esEntrenador}>
      {errorCats && <ErrorCarga mensaje={errorCats} />}

      {categorias?.length > 0 && (
        <View style={{ marginBottom: 12 }}>
          <Chips scroll valor={categoriaId} onChange={setCategoriaId} opciones={categorias.map((c) => ({ valor: c.id, label: c.nombre }))} />
        </View>
      )}
      {categorias?.length === 0 && <Vacio texto="No tenés categorías asignadas." icono="people-outline" />}

      {categoriaId && (
        <>
          <Card style={ui.rowBetween}>
            <TouchableOpacity hitSlop={12} onPress={() => setFecha(sumarDias(fecha, -1))}>
              <Ionicons name="chevron-back" size={22} color={colors.primary} />
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={ui.titulo}>{fecha === hoy ? 'Hoy · ' : ''}{fmtFechaLarga(fecha)}</Text>
              {data && <Text style={ui.sub}>{data.yaTomada ? 'Asistencia ya registrada (se puede corregir)' : 'Sin registrar'}</Text>}
            </View>
            <TouchableOpacity hitSlop={12} disabled={fecha >= hoy} onPress={() => setFecha(sumarDias(fecha, 1))}>
              <Ionicons name="chevron-forward" size={22} color={fecha >= hoy ? colors.border : colors.primary} />
            </TouchableOpacity>
          </Card>

          {error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : (cargando || !data) ? <Cargando /> : jugadores.length === 0 ? (
            <Vacio texto="Esta categoría no tiene jugadores." icono="people-outline" />
          ) : (
            <>
              <View style={[ui.rowBetween, { marginBottom: 8 }]}>
                <Text style={ui.titulo}>{cantPresentes} de {jugadores.length} presentes</Text>
                <View style={[ui.row, { gap: 14 }]}>
                  <TouchableOpacity onPress={() => marcarTodos(true)}><Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>Todos</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => marcarTodos(false)}><Text style={{ color: colors.muted, fontWeight: '700', fontSize: 13 }}>Ninguno</Text></TouchableOpacity>
                </View>
              </View>

              <Card style={{ paddingVertical: 4 }}>
                {jugadores.map((j, i) => {
                  const presente = !!presentes[j.jugadorId];
                  const pct = data.porcentajes[j.jugadorId];
                  return (
                    <TouchableOpacity key={j.jugadorId} style={[ui.item, i > 0 && ui.itemBorde]} activeOpacity={0.7}
                      onPress={() => marcar(j.jugadorId, !presente)}>
                      <Ionicons name={presente ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={presente ? colors.ok : colors.border} />
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={ui.titulo}>{j.jugadorNombre}</Text>
                        <Text style={ui.sub}>{pct === null || pct === undefined ? 'Sin historial' : `Asistencia histórica ${pct}%`}</Text>
                      </View>
                      <Badge texto={presente ? 'Presente' : 'Ausente'} tono={presente ? 'ok' : 'neutro'} />
                    </TouchableOpacity>
                  );
                })}
              </Card>

              <Boton label={data.yaTomada ? 'Guardar cambios' : 'Guardar asistencia'} icono="save-outline" onPress={guardar}
                cargando={guardando} disabled={data.yaTomada && !modificado} />
            </>
          )}
        </>
      )}
    </Screen>
  );
}
