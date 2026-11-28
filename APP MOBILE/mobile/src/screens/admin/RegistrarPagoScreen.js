// A7 — Registrar pago
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { BadgeEstado, Boton, Campo, Card, Chips, Fila, Screen, Seccion, styles as ui } from '../../components/ui';
import { cuotasService } from '../../services/api';
import { colors } from '../../theme';
import { fmtFecha, fmtPeso, periodo } from '../../utils/formato';

const METODOS = ['Efectivo', 'Transferencia', 'Tarjeta'].map((m) => ({ valor: m, label: m }));

export default function RegistrarPagoScreen({ route, navigation }) {
  const { cuota } = route.params;
  const pagada = cuota.estado === 'pagada';

  const [metodo, setMetodo] = useState('Efectivo');
  const [monto, setMonto] = useState(String(Math.round(cuota.total)));
  const [guardando, setGuardando] = useState(false);

  const ejecutar = async (accion, mensajeOk) => {
    setGuardando(true);
    try {
      await accion();
      Alert.alert('Listo', mensajeOk);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setGuardando(false);
    }
  };

  const pagar = () => {
    const importe = Number(monto);
    if (!importe || importe <= 0) return Alert.alert('Monto inválido', 'Ingresá el importe cobrado');
    return ejecutar(() => cuotasService.pagar(cuota.id, importe, metodo), `Pago de ${fmtPeso(importe)} registrado (${metodo}).`);
  };

  const anular = () => {
    Alert.alert('Anular pago', 'La cuota vuelve a quedar impaga. ¿Continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Anular pago', style: 'destructive', onPress: () => ejecutar(() => cuotasService.anularPago(cuota.id), 'El pago fue anulado.') },
    ]);
  };

  return (
    <Screen titulo={pagada ? 'Detalle de la cuota' : 'Registrar pago'} atras>
      <Card>
        <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>{cuota.jugadorNombre}</Text>
        <Text style={[ui.sub, { marginBottom: 8 }]}>{cuota.categoriaNombre} · {periodo(cuota.periodoMes, cuota.periodoAnio)}</Text>
        <BadgeEstado estado={cuota.estado} />
        <Text style={{ height: 8 }} />
        <Fila k="Monto de la categoría" v={fmtPeso(cuota.monto)} />
        <Fila k="Descuento por hermanos (10%)" v={cuota.descuentoHermanos > 0 ? `− ${fmtPeso(cuota.descuentoHermanos)}` : 'No aplica'}
          color={cuota.descuentoHermanos > 0 ? colors.ok : undefined} />
        <Fila k="Total a pagar" v={fmtPeso(cuota.total)} color={colors.primary} />
        <Fila k="Vencimiento" v={fmtFecha(cuota.fechaVencimiento)} />
        {pagada && <Fila k="Pagada el" v={`${fmtFecha(cuota.fechaPago)} · ${cuota.metodoPago ?? ''}`} />}
      </Card>

      {pagada ? (
        <Boton label="Anular pago" variante="peligro" onPress={anular} cargando={guardando} />
      ) : (
        <>
          <Seccion>Datos del pago</Seccion>
          <Card>
            <Text style={ui.label}>Medio de pago</Text>
            <Chips valor={metodo} onChange={setMetodo} opciones={METODOS} />
            <Text style={{ height: 12 }} />
            <Campo label="Importe cobrado ($)" value={monto} onChangeText={(t) => setMonto(t.replace(/\D/g, ''))} keyboardType="number-pad" />
          </Card>
          <Boton label={`Confirmar pago de ${fmtPeso(Number(monto) || 0)}`} icono="checkmark-circle-outline" onPress={pagar} cargando={guardando} />
        </>
      )}
    </Screen>
  );
}
