// A6 — Cuotas del período
import { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BadgeEstado, Boton, Card, Cargando, Chips, ErrorCarga, Kpi, Screen, Vacio, styles as ui } from '../../components/ui';
import { categoriasService, cuotasService } from '../../services/api';
import { colors } from '../../theme';
import { fmtPeso, periodo } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

const FILTROS = [
  { valor: '', label: 'Todas' },
  { valor: 'impaga', label: 'Impagas' },
  { valor: 'pagada', label: 'Pagadas' },
];

export default function CuotasScreen({ navigation }) {
  const hoy = new Date();
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [categoriaId, setCategoriaId] = useState(null);
  const [estado, setEstado] = useState('');
  const [generando, setGenerando] = useState(false);

  const { data, error, cargando, refrescando, recargar } = useCarga(async () => {
    const [cuotas, categorias] = await Promise.all([
      cuotasService.getAll({ mes, anio, categoriaId }),
      categoriasService.getAll(),
    ]);
    return { cuotas, categorias };
  }, [mes, anio, categoriaId]);

  const moverMes = (delta) => {
    const d = new Date(anio, mes - 1 + delta, 1);
    setMes(d.getMonth() + 1);
    setAnio(d.getFullYear());
  };

  const generar = () => {
    Alert.alert(
      'Generar cuotas',
      `Se crea la cuota de ${periodo(mes, anio)} para todos los jugadores activos, con el monto de su categoría y 10% de descuento a los hermanos. Las que ya existen no se duplican.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Generar',
          onPress: async () => {
            setGenerando(true);
            try {
              const res = await cuotasService.generar(mes, anio);
              Alert.alert('Cuotas', res.message);
              recargar();
            } catch (e) {
              Alert.alert('Error', e.message);
            } finally {
              setGenerando(false);
            }
          },
        },
      ],
    );
  };

  const todas = data?.cuotas ?? [];
  const cuotas = todas.filter((c) => !estado || (estado === 'impaga' ? c.estado !== 'pagada' : c.estado === 'pagada'));
  const pagadas = todas.filter((c) => c.estado === 'pagada');
  const impagas = todas.filter((c) => c.estado !== 'pagada');
  const suma = (lista) => lista.reduce((acc, c) => acc + c.total, 0);

  return (
    <Screen titulo="Cuotas" subtitulo="Estado de pago por período" tab="Cuotas" onRefresh={recargar} refreshing={refrescando}>
      <Card style={ui.rowBetween}>
        <TouchableOpacity hitSlop={12} onPress={() => moverMes(-1)}><Ionicons name="chevron-back" size={22} color={colors.primary} /></TouchableOpacity>
        <Text style={ui.titulo}>{periodo(mes, anio)}</Text>
        <TouchableOpacity hitSlop={12} onPress={() => moverMes(1)}><Ionicons name="chevron-forward" size={22} color={colors.primary} /></TouchableOpacity>
      </Card>

      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : (
        <>
          <View style={ui.gap}>
            <Kpi valor={fmtPeso(suma(pagadas))} label={`Cobrado · ${pagadas.length} cuotas`} tono="ok" />
            <Kpi valor={fmtPeso(suma(impagas))} label={`A cobrar · ${impagas.length} cuotas`} tono={impagas.length ? 'danger' : 'ok'} />
          </View>

          <View style={{ marginBottom: 10 }}>
            <Chips scroll valor={categoriaId} onChange={setCategoriaId}
              opciones={[{ valor: null, label: 'Todas las categorías' }, ...data.categorias.map((c) => ({ valor: c.id, label: c.nombre }))]} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <Chips valor={estado} onChange={setEstado} opciones={FILTROS} />
          </View>

          {todas.length === 0 ? (
            <Vacio texto={`Todavía no se generaron las cuotas de ${periodo(mes, anio)}.`} icono="wallet-outline" />
          ) : cuotas.length === 0 ? (
            <Vacio texto="No hay cuotas con ese filtro." />
          ) : (
            <Card style={{ paddingVertical: 4 }}>
              {cuotas.map((c, i) => (
                <TouchableOpacity key={c.id} style={[ui.item, i > 0 && ui.itemBorde]} activeOpacity={0.7}
                  onPress={() => navigation.navigate('RegistrarPago', { cuota: c })}>
                  <View style={{ flex: 1 }}>
                    <Text style={ui.titulo}>{c.jugadorNombre}</Text>
                    <Text style={ui.sub}>
                      {c.categoriaNombre} · {fmtPeso(c.total)}
                      {c.descuentoHermanos > 0 ? ` (desc. hermanos −${fmtPeso(c.descuentoHermanos)})` : ''}
                    </Text>
                  </View>
                  <BadgeEstado estado={c.estado} />
                </TouchableOpacity>
              ))}
            </Card>
          )}

          <Boton label={`Generar cuotas de ${periodo(mes, anio)}`} icono="flash-outline" variante="secundario" onPress={generar} cargando={generando} />
          <Text style={[ui.nota, { marginTop: 10 }]}>Tocá una cuota para registrar el pago o ver su detalle.</Text>
        </>
      )}
    </Screen>
  );
}
