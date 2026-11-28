// F2 — Estado de cuenta: cuotas de cada hijo, con el descuento por hermanos a la vista
import { Text, View } from 'react-native';
import { Badge, BadgeEstado, Card, Cargando, ErrorCarga, Kpi, Screen, Seccion, Vacio, styles as ui } from '../../components/ui';
import { familiaService } from '../../services/api';
import { colors } from '../../theme';
import { fmtFecha, fmtPeso, periodo } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

export default function EstadoCuentaScreen() {
  const { data: f, error, cargando, refrescando, recargar } = useCarga(() => familiaService.resumen());

  if (cargando) return <Screen titulo="Estado de cuenta" tab="EstadoCuenta"><Cargando /></Screen>;
  if (error) return <Screen titulo="Estado de cuenta" tab="EstadoCuenta"><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const alDia = f.cuotasImpagas === 0;

  return (
    <Screen titulo="Estado de cuenta" subtitulo="Cuotas por período" tab="EstadoCuenta" onRefresh={recargar} refreshing={refrescando}>
      <View style={ui.gap}>
        <Kpi valor={alDia ? 'Al día' : fmtPeso(f.totalAdeudado)} label={alDia ? 'Sin deuda' : 'Total adeudado'} tono={alDia ? 'ok' : 'danger'} />
        <Kpi valor={f.cuotasImpagas} label="Cuotas pendientes" tono={alDia ? 'ok' : 'danger'} />
      </View>

      {f.tieneDescuentoHermanos && (
        <Card style={{ backgroundColor: colors.primarySoft }}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Descuento por hermanos</Text>
          <Text style={ui.sub}>Tenés más de un hijo en el club: cada cuota ya incluye el 10% de descuento.</Text>
        </Card>
      )}

      {f.hijos.length === 0 && <Vacio texto="Todavía no hay jugadores asociados a tu familia." icono="people-outline" />}

      {f.hijos.map((h) => (
        <View key={h.id}>
          <View style={ui.rowBetween}>
            <Seccion>{h.nombre} {h.apellido} · {h.categoriaNombre}</Seccion>
            {h.adeudado > 0 ? <Badge texto={`Debe ${fmtPeso(h.adeudado)}`} tono="danger" /> : <Badge texto="Al día" tono="ok" />}
          </View>
          <Card style={{ paddingVertical: 4 }}>
            {h.cuotas.length === 0 && <Text style={[ui.sub, { paddingVertical: 10 }]}>Todavía no tiene cuotas generadas.</Text>}
            {h.cuotas.map((c, i) => (
              <View key={c.id} style={[ui.item, i > 0 && ui.itemBorde]}>
                <View style={{ flex: 1 }}>
                  <Text style={ui.titulo}>{periodo(c.periodoMes, c.periodoAnio)}</Text>
                  <Text style={ui.sub}>
                    {fmtPeso(c.total)}
                    {c.descuentoHermanos > 0 ? ` (cuota ${fmtPeso(c.monto)} − desc. ${fmtPeso(c.descuentoHermanos)})` : ''}
                  </Text>
                  <Text style={ui.sub}>
                    {c.estado === 'pagada'
                      ? `Pagada el ${fmtFecha(c.fechaPago)}${c.metodoPago ? ` · ${c.metodoPago}` : ''}`
                      : `Vence el ${fmtFecha(c.fechaVencimiento)}`}
                  </Text>
                </View>
                <BadgeEstado estado={c.estado} />
              </View>
            ))}
          </Card>
        </View>
      ))}

      <Text style={ui.nota}>Los pagos se registran en la Secretaría del club. Si ya pagaste y la cuota figura pendiente, avisanos.</Text>
    </Screen>
  );
}
