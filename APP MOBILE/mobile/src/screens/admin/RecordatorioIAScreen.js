// A9 — Recordatorio IA: redacta el mensaje para las familias a partir de los datos de cada jugador
import { useState } from 'react';
import { Alert, Share, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Boton, Card, Cargando, Chips, ErrorCarga, Screen, Seccion, Vacio, styles as ui } from '../../components/ui';
import { documentacionService, iaService, reportesService } from '../../services/api';
import { colors } from '../../theme';
import { fmtPeso } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

const TIPOS = [
  { valor: 'morosidad', label: 'Cuotas impagas' },
  { valor: 'seguro', label: 'Seguro' },
  { valor: 'carnet', label: 'Carnet de liga' },
];

const TEXTO_SEGURO = { vencido: 'Seguro vencido', por_vencer: 'Seguro por vencer', sin_seguro: 'Sin seguro' };
const TEXTO_CARNET = { vencido: 'Carnet vencido', por_vencer: 'Carnet por vencer', pendiente: 'Carnet en trámite', sin_carnet: 'Sin carnet' };

export default function RecordatorioIAScreen() {
  const [tipo, setTipo] = useState('morosidad');
  const [seleccion, setSeleccion] = useState([]);
  const [resultado, setResultado] = useState(null);
  const [generando, setGenerando] = useState(false);

  // Jugadores a los que les corresponde el recordatorio, según el tipo elegido
  const { data, error, cargando, recargar } = useCarga(async () => {
    if (tipo === 'morosidad') {
      const morosos = await reportesService.morosidad();
      return morosos.map((m) => ({
        id: m.jugadorId, nombre: m.jugador, detalle: `${m.categoria} · ${m.cuotasPendientes} cuota(s) · ${fmtPeso(m.totalDeuda)}`, contacto: m.contacto,
      }));
    }
    const docs = await documentacionService.get({ filtro: 'alertas' });
    return docs
      .filter((d) => (tipo === 'seguro' ? d.seguroEstado !== 'vigente' : d.carnetEstado !== 'activo'))
      .map((d) => ({
        id: d.jugadorId, nombre: d.jugadorNombre, contacto: d.contacto,
        detalle: `${d.categoriaNombre} · ${tipo === 'seguro' ? TEXTO_SEGURO[d.seguroEstado] : TEXTO_CARNET[d.carnetEstado]}`,
      }));
  }, [tipo]);

  const cambiarTipo = (t) => {
    setTipo(t);
    setSeleccion([]);
    setResultado(null);
  };

  const alternar = (id) => setSeleccion((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const generar = async () => {
    if (seleccion.length === 0) return Alert.alert('Elegí jugadores', 'Seleccioná al menos un jugador para el recordatorio');
    setGenerando(true);
    try {
      setResultado(await iaService.recordatorio(tipo, seleccion));
    } catch (e) {
      Alert.alert('No se pudo generar', e.message);
    } finally {
      setGenerando(false);
    }
  };

  const lista = data ?? [];

  return (
    <Screen titulo="Recordatorio IA" subtitulo="Mensajes para las familias" atras>
      <Seccion>Motivo</Seccion>
      <View style={{ marginBottom: 12 }}>
        <Chips valor={tipo} onChange={cambiarTipo} opciones={TIPOS} />
      </View>

      <View style={ui.rowBetween}>
        <Seccion>Jugadores ({seleccion.length} seleccionados)</Seccion>
        {lista.length > 0 && (
          <TouchableOpacity onPress={() => setSeleccion(seleccion.length === lista.length ? [] : lista.map((j) => j.id))}>
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>
              {seleccion.length === lista.length ? 'Quitar todos' : 'Elegir todos'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : lista.length === 0 ? (
        <Vacio texto="No hay jugadores con este pendiente. ¡Todo al día!" icono="checkmark-done-outline" />
      ) : (
        <Card style={{ paddingVertical: 4 }}>
          {lista.map((j, i) => {
            const on = seleccion.includes(j.id);
            return (
              <TouchableOpacity key={j.id} style={[ui.item, i > 0 && ui.itemBorde]} activeOpacity={0.7} onPress={() => alternar(j.id)}>
                <Ionicons name={on ? 'checkbox' : 'square-outline'} size={22} color={on ? colors.primary : colors.muted} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={ui.titulo}>{j.nombre}</Text>
                  <Text style={ui.sub}>{j.detalle}{j.contacto ? ` · ${j.contacto}` : ''}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </Card>
      )}

      <Boton label="Generar recordatorio" icono="sparkles-outline" onPress={generar} cargando={generando} disabled={seleccion.length === 0} />

      {resultado && (
        <>
          <View style={[ui.rowBetween, { marginTop: 18 }]}>
            <Seccion>Mensaje</Seccion>
            <Badge texto={resultado.generadoPorIa ? 'Redactado con IA' : 'Plantilla (sin API key)'} tono={resultado.generadoPorIa ? 'club' : 'neutro'} />
          </View>
          <Card>
            <Text selectable style={{ fontSize: 14, lineHeight: 21, color: colors.text }}>{resultado.mensaje}</Text>
          </Card>
          <Boton label="Compartir (WhatsApp, mail…)" icono="share-social-outline" variante="secundario"
            onPress={() => Share.share({ message: resultado.mensaje })} />
        </>
      )}
    </Screen>
  );
}
