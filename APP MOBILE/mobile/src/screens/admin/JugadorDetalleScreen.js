// A4 — Ficha del jugador
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import {
  Badge, BadgeEstado, Barra, Boton, Card, Cargando, ErrorCarga, Fila, HeaderBtn, Screen, Seccion, styles as ui,
} from '../../components/ui';
import { getUsuario, jugadoresService } from '../../services/api';
import { colors } from '../../theme';
import { calcularEdad, fmtFecha, fmtPeso, periodo } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

export default function JugadorDetalleScreen({ route, navigation }) {
  const { jugadorId } = route.params;
  const esAdmin = getUsuario()?.rol === 'admin';
  const { data, error, cargando, recargar } = useCarga(() => jugadoresService.getById(jugadorId), [jugadorId]);

  if (cargando) return <Screen titulo="Ficha del jugador" atras><Cargando /></Screen>;
  if (error) return <Screen titulo="Ficha del jugador" atras><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const { jugador: j, hermanos = [], cuotas = [], asistencias = [], documentacion: doc, asistenciaPorcentaje } = data;

  const darDeBaja = () => {
    Alert.alert('Dar de baja', `¿Dar de baja a ${j.nombre} ${j.apellido}? Deja de figurar en el padrón.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Dar de baja', style: 'destructive',
        onPress: async () => {
          try {
            await jugadoresService.eliminar(jugadorId);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const editar = esAdmin ? <HeaderBtn label="Editar" onPress={() => navigation.navigate('JugadorForm', { jugador: j })} /> : null;

  return (
    <Screen titulo="Ficha del jugador" atras derecha={editar}>
      <Card>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text }}>{j.apellido}, {j.nombre}</Text>
        <Text style={[ui.sub, { marginBottom: 8 }]}>{j.categoriaNombre} · {calcularEdad(j.fechaNacimiento)} años</Text>
        {doc && (
          <Badge texto={doc.habilitado ? 'Habilitado para jugar' : `No habilitado: ${doc.motivoBloqueo}`} tono={doc.habilitado ? 'ok' : 'danger'} />
        )}
        <View style={ui.separador} />
        <Fila k="DNI" v={j.dni} />
        <Fila k="Nacimiento" v={fmtFecha(j.fechaNacimiento)} />
        <Fila k="Alta en el club" v={fmtFecha(j.fechaAlta)} />
      </Card>

      <Seccion>Documentación</Seccion>
      <Card onPress={esAdmin && doc ? () => navigation.navigate('DocumentacionForm', { doc }) : undefined}>
        <View style={ui.rowBetween}>
          <Text style={ui.filaK}>Seguro</Text>
          <BadgeEstado estado={doc?.seguroEstado ?? 'sin_seguro'} />
        </View>
        {doc?.seguroHasta && <Text style={ui.sub}>Póliza {doc.numeroPoliza} · vence {fmtFecha(doc.seguroHasta)}</Text>}
        <View style={ui.separador} />
        <View style={ui.rowBetween}>
          <Text style={ui.filaK}>Carnet de liga</Text>
          <BadgeEstado estado={doc?.carnetEstado ?? 'sin_carnet'} prefijo={doc?.carnetEstado === 'pendiente' ? 'Carnet' : undefined} />
        </View>
        {doc?.carnetId && <Text style={ui.sub}>N° {doc.numeroCarnet} · temporada {doc.carnetTemporada}</Text>}
        {esAdmin && <Text style={[ui.sub, { color: colors.primary, marginTop: 8, fontWeight: '600' }]}>Tocá para cargar o renovar ›</Text>}
      </Card>

      <Seccion>Asistencia</Seccion>
      <Card>
        {asistenciaPorcentaje === null || asistenciaPorcentaje === undefined ? (
          <Text style={ui.sub}>Todavía no tiene asistencias registradas.</Text>
        ) : (
          <>
            <View style={ui.rowBetween}>
              <Text style={ui.filaK}>Presentismo histórico</Text>
              <Text style={{ fontSize: 18, fontWeight: '800', color: colors.primary }}>{asistenciaPorcentaje}%</Text>
            </View>
            <View style={{ marginVertical: 8 }}><Barra porcentaje={asistenciaPorcentaje} /></View>
            <View style={[ui.row, { flexWrap: 'wrap', gap: 6 }]}>
              {asistencias.map((a) => (
                <Badge key={a.id} texto={`${fmtFecha(a.fecha).slice(0, 5)} ${a.presente ? '✓' : '✗'}`} tono={a.presente ? 'ok' : 'danger'} />
              ))}
            </View>
          </>
        )}
      </Card>

      <Seccion>Familia</Seccion>
      <Card>
        {j.grupoFamiliarId ? (
          <>
            <Fila k="Contacto" v={j.grupoFamiliarContacto} />
            <Fila k="Teléfono" v={j.grupoFamiliarTelefono || '—'} />
            <Fila k="Email" v={j.grupoFamiliarEmail || '—'} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 10 }}>
              Hermanos en el club{hermanos.length > 0 ? ' · 10% de descuento en la cuota' : ''}
            </Text>
            {hermanos.length === 0 && <Text style={ui.sub}>No tiene hermanos registrados.</Text>}
            {hermanos.map((h) => (
              <TouchableOpacity key={h.id} style={[ui.rowBetween, { paddingVertical: 10 }, ui.itemBorde, { marginTop: 6 }]}
                onPress={() => navigation.push('JugadorDetalle', { jugadorId: h.id })}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{h.apellido}, {h.nombre}</Text>
                <Text style={ui.sub}>{h.categoriaNombre} ›</Text>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <Text style={ui.sub}>Sin grupo familiar.{esAdmin ? ' Usá "Editar" para vincularlo con un hermano o cargar la familia.' : ''}</Text>
        )}
      </Card>

      {esAdmin && (
        <>
          <Seccion>Cuotas</Seccion>
          <Card>
            {cuotas.length === 0 && <Text style={ui.sub}>Sin cuotas generadas.</Text>}
            {cuotas.slice(0, 6).map((c, i) => (
              <View key={c.id} style={[ui.rowBetween, { paddingVertical: 8 }, i > 0 && ui.itemBorde]}>
                <View>
                  <Text style={{ fontSize: 14, color: colors.text, fontWeight: '600' }}>{periodo(c.periodoMes, c.periodoAnio)}</Text>
                  <Text style={ui.sub}>{fmtPeso(c.total)}{c.descuentoHermanos > 0 ? ' · con desc. hermanos' : ''}</Text>
                </View>
                <BadgeEstado estado={c.estado} />
              </View>
            ))}
          </Card>
          <Boton label="Dar de baja" variante="peligro" onPress={darDeBaja} />
        </>
      )}
    </Screen>
  );
}
