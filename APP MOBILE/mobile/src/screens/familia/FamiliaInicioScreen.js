// F1 — Inicio familia: estado general y los hijos
import { Text, View } from 'react-native';
import { Avatar, Badge, BadgeEstado, Barra, Card, Cargando, ErrorCarga, Screen, Seccion, Vacio, styles as ui } from '../../components/ui';
import { familiaService, getUsuario } from '../../services/api';
import { colors } from '../../theme';
import { fmtFecha, fmtFechaLarga, fmtPeso, iniciales } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

export default function FamiliaInicioScreen({ navigation }) {
  const { data: f, error, cargando, refrescando, recargar } = useCarga(() => familiaService.resumen());

  if (cargando) return <Screen titulo="Inicio" tab="FamiliaInicio"><Cargando /></Screen>;
  if (error) return <Screen titulo="Inicio" tab="FamiliaInicio"><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const alDia = f.cuotasImpagas === 0;
  const proximo = f.proximosPartidos[0];

  return (
    <Screen titulo="Unión del Sur" subtitulo={`Hola, ${f.contacto || getUsuario()?.nombre || ''}`} tab="FamiliaInicio"
      onRefresh={recargar} refreshing={refrescando}>
      <Card onPress={() => navigation.reset({ index: 0, routes: [{ name: 'EstadoCuenta' }] })}
        style={{ backgroundColor: alDia ? colors.okSoft : colors.dangerSoft }}>
        <Text style={{ fontSize: 13, color: alDia ? colors.ok : colors.danger, fontWeight: '700' }}>ESTADO DE CUENTA</Text>
        <Text style={{ fontSize: 26, fontWeight: '800', color: alDia ? colors.ok : colors.danger, marginTop: 2 }}>
          {alDia ? 'Estás al día' : fmtPeso(f.totalAdeudado)}
        </Text>
        <Text style={ui.sub}>
          {alDia ? 'No tenés cuotas pendientes.' : `${f.cuotasImpagas} cuota(s) pendiente(s) · tocá para ver el detalle`}
        </Text>
        {f.tieneDescuentoHermanos && (
          <View style={{ marginTop: 8 }}><Badge texto="10% de descuento por hermanos aplicado" tono="club" /></View>
        )}
      </Card>

      <Seccion>Mis hijos</Seccion>
      {f.hijos.length === 0 && <Vacio texto="Todavía no hay jugadores asociados a tu familia. Consultá en Secretaría." icono="people-outline" />}
      {f.hijos.map((h) => {
        const d = h.documentacion;
        return (
          <Card key={h.id}>
            <View style={ui.row}>
              <Avatar texto={iniciales(h.nombre, h.apellido)} size={46} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: colors.text }}>{h.nombre} {h.apellido}</Text>
                <Text style={ui.sub}>{h.categoriaNombre} · DT {h.entrenadorNombre || 'sin asignar'}</Text>
              </View>
            </View>

            {d && (
              <View style={{ marginTop: 10 }}>
                <Badge texto={d.habilitado ? 'Habilitado para jugar' : `No habilitado: ${d.motivoBloqueo}`} tono={d.habilitado ? 'ok' : 'danger'} />
              </View>
            )}

            <View style={ui.separador} />
            <View style={[ui.rowBetween, { marginBottom: 6 }]}>
              <Text style={ui.filaK}>Seguro{d?.seguroHasta ? ` · hasta ${fmtFecha(d.seguroHasta)}` : ''}</Text>
              <BadgeEstado estado={d?.seguroEstado ?? 'sin_seguro'} />
            </View>
            <View style={[ui.rowBetween, { marginBottom: 10 }]}>
              <Text style={ui.filaK}>Carnet de liga{d?.carnetTemporada ? ` · ${d.carnetTemporada}` : ''}</Text>
              <BadgeEstado estado={d?.carnetEstado ?? 'sin_carnet'} prefijo={d?.carnetEstado === 'pendiente' ? 'Carnet' : undefined} />
            </View>

            <View style={ui.rowBetween}>
              <Text style={ui.filaK}>Asistencia a entrenamientos</Text>
              <Text style={{ fontWeight: '800', color: colors.primary }}>
                {h.asistenciaPorcentaje === null ? 'Sin registros' : `${h.asistenciaPorcentaje}%`}
              </Text>
            </View>
            {h.asistenciaPorcentaje !== null && (
              <>
                <View style={{ marginTop: 6 }}><Barra porcentaje={h.asistenciaPorcentaje} /></View>
                <View style={[ui.row, { flexWrap: 'wrap', gap: 5, marginTop: 8 }]}>
                  {h.ultimasAsistencias.map((a) => (
                    <Badge key={a.id} texto={`${fmtFecha(a.fecha).slice(0, 5)} ${a.presente ? '✓' : '✗'}`} tono={a.presente ? 'ok' : 'danger'} />
                  ))}
                </View>
              </>
            )}
          </Card>
        );
      })}

      <Seccion>Próximo partido</Seccion>
      <Card onPress={() => navigation.reset({ index: 0, routes: [{ name: 'FamiliaPartidos' }] })}>
        {proximo ? (
          <>
            <Text style={ui.titulo}>{proximo.categoriaNombre} vs {proximo.rival}</Text>
            <Text style={ui.sub}>{fmtFechaLarga(proximo.fecha)} · {proximo.hora} · {proximo.lugar === 'local' ? 'De local' : 'De visitante'}</Text>
          </>
        ) : <Text style={ui.sub}>No hay partidos programados por ahora.</Text>}
      </Card>
    </Screen>
  );
}
