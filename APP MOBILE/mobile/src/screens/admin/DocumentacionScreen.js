// A8 — Seguro y carnets
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BadgeEstado, Card, Cargando, Chips, ErrorCarga, Kpi, Screen, Vacio, styles as ui } from '../../components/ui';
import { documentacionService } from '../../services/api';
import { colors } from '../../theme';
import { fmtFecha } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

const FILTROS = [
  { valor: 'alertas', label: 'Con alertas' },
  { valor: 'no_habilitados', label: 'No habilitados' },
  { valor: 'todos', label: 'Todos' },
];

export default function DocumentacionScreen({ navigation }) {
  const [filtro, setFiltro] = useState('alertas');
  const { data, error, cargando, refrescando, recargar } = useCarga(() => documentacionService.get());

  if (cargando) return <Screen titulo="Documentación" tab="Documentacion"><Cargando /></Screen>;
  if (error) return <Screen titulo="Documentación" tab="Documentacion"><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const conAlerta = (d) => d.seguroEstado !== 'vigente' || d.carnetEstado !== 'activo';
  const lista = data.filter((d) => (filtro === 'todos' ? true : filtro === 'no_habilitados' ? !d.habilitado : conAlerta(d)));
  const porVencer = data.filter((d) => d.seguroEstado === 'por_vencer' || d.carnetEstado === 'por_vencer').length;
  const noHabilitados = data.filter((d) => !d.habilitado).length;

  return (
    <Screen titulo="Documentación" subtitulo="Seguro y carnet de liga" tab="Documentacion" onRefresh={recargar} refreshing={refrescando}>
      <View style={ui.gap}>
        <Kpi valor={noHabilitados} label="No habilitados para jugar" tono={noHabilitados ? 'danger' : 'ok'} onPress={() => setFiltro('no_habilitados')} />
        <Kpi valor={porVencer} label="Vencen en 15 días" tono={porVencer ? 'warn' : 'ok'} onPress={() => setFiltro('alertas')} />
      </View>

      <View style={{ marginBottom: 12 }}>
        <Chips valor={filtro} onChange={setFiltro} opciones={FILTROS} />
      </View>

      {lista.length === 0 ? (
        <Vacio texto={filtro === 'todos' ? 'No hay jugadores cargados.' : 'Sin alertas: toda la documentación está al día.'} icono="shield-checkmark-outline" />
      ) : (
        <Card style={{ paddingVertical: 4 }}>
          {lista.map((d, i) => (
            <TouchableOpacity key={d.jugadorId} style={[ui.item, i > 0 && ui.itemBorde]} activeOpacity={0.7}
              onPress={() => navigation.navigate('DocumentacionForm', { doc: d })}>
              <View style={{ flex: 1 }}>
                <Text style={ui.titulo}>{d.jugadorNombre}</Text>
                <Text style={[ui.sub, { marginBottom: 6 }]}>
                  {d.categoriaNombre}{d.seguroHasta ? ` · seguro hasta ${fmtFecha(d.seguroHasta)}` : ''}
                </Text>
                <View style={[ui.row, { gap: 6, flexWrap: 'wrap' }]}>
                  <BadgeEstado estado={d.seguroEstado} prefijo={d.seguroEstado === 'sin_seguro' ? undefined : 'Seguro'} />
                  <BadgeEstado estado={d.carnetEstado} prefijo={d.carnetEstado === 'sin_carnet' ? undefined : 'Carnet'} />
                </View>
              </View>
              <Ionicons name={d.habilitado ? 'checkmark-circle' : 'close-circle'} size={22} color={d.habilitado ? colors.ok : colors.danger} />
            </TouchableOpacity>
          ))}
        </Card>
      )}

      <Text style={ui.nota}>
        Un jugador está habilitado para jugar solo si tiene seguro vigente y carnet de liga activo. Tocá un jugador para cargar o renovar su documentación.
      </Text>
    </Screen>
  );
}
