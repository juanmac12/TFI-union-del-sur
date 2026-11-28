// A8 — Carga y renovación del seguro y del carnet de liga de un jugador
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { BadgeEstado, Boton, Campo, Card, Chips, Screen, Seccion, styles as ui } from '../../components/ui';
import { documentacionService } from '../../services/api';
import { aIso, deIso, fechaAIso, fmtFecha, hoyIso, mascaraFecha } from '../../utils/formato';

const ESTADOS_CARNET = [
  { valor: 'pendiente', label: 'En trámite' },
  { valor: 'activo', label: 'Activo' },
  { valor: 'vencido', label: 'Vencido' },
];

// ISO + n años -> DD/MM/AAAA
const unAnioDespues = (iso) => {
  const d = deIso(iso);
  d.setFullYear(d.getFullYear() + 1);
  return fmtFecha(aIso(d));
};

export default function DocumentacionFormScreen({ route, navigation }) {
  const { doc } = route.params;
  const hoy = hoyIso();

  // Seguro
  const [poliza, setPoliza] = useState(doc.numeroPoliza ?? '');
  const [desde, setDesde] = useState(doc.seguroDesde ? fmtFecha(doc.seguroDesde) : fmtFecha(hoy));
  const [hasta, setHasta] = useState(doc.seguroHasta ? fmtFecha(doc.seguroHasta) : unAnioDespues(hoy));
  const [guardandoSeguro, setGuardandoSeguro] = useState(false);

  // Carnet
  const [numero, setNumero] = useState(doc.numeroCarnet ?? '');
  const [temporada, setTemporada] = useState(doc.carnetTemporada ?? String(new Date().getFullYear()));
  const [estado, setEstado] = useState(doc.carnetEstadoDb ?? 'pendiente');
  const [emision, setEmision] = useState(doc.carnetEmision ? fmtFecha(doc.carnetEmision) : '');
  const [vencimiento, setVencimiento] = useState(doc.carnetVencimiento ? fmtFecha(doc.carnetVencimiento) : '');
  const [guardandoCarnet, setGuardandoCarnet] = useState(false);

  // "Renovar": nueva vigencia de un año a partir de hoy
  const renovar = () => {
    setDesde(fmtFecha(hoy));
    setHasta(unAnioDespues(hoy));
  };

  const guardarSeguro = async () => {
    const d = fechaAIso(desde);
    const h = fechaAIso(hasta);
    if (!poliza.trim()) return Alert.alert('Faltan datos', 'Ingresá el número de póliza');
    if (!d || !h) return Alert.alert('Fecha inválida', 'Usá el formato DD/MM/AAAA');
    if (h < d) return Alert.alert('Fechas inválidas', 'La vigencia "hasta" no puede ser anterior a "desde"');

    setGuardandoSeguro(true);
    try {
      await documentacionService.guardarSeguro(doc.seguroId, {
        jugadorId: doc.jugadorId, numeroPoliza: poliza.trim(), vigenteDesde: d, vigenteHasta: h,
      });
      Alert.alert('Seguro guardado', `Vigente hasta el ${hasta}.`);
      navigation.goBack();
    } catch (e) {
      Alert.alert('No se pudo guardar', e.message);
    } finally {
      setGuardandoSeguro(false);
    }
  };

  const guardarCarnet = async () => {
    const e = emision ? fechaAIso(emision) : null;
    const v = vencimiento ? fechaAIso(vencimiento) : null;
    if (estado !== 'pendiente' && !numero.trim()) return Alert.alert('Faltan datos', 'Ingresá el número de carnet');
    if ((emision && !e) || (vencimiento && !v)) return Alert.alert('Fecha inválida', 'Usá el formato DD/MM/AAAA');
    if (estado === 'activo' && !v) return Alert.alert('Faltan datos', 'Un carnet activo necesita fecha de vencimiento');

    setGuardandoCarnet(true);
    try {
      await documentacionService.guardarCarnet(doc.carnetId, {
        jugadorId: doc.jugadorId,
        numeroCarnet: numero.trim() || 'EN TRÁMITE',
        temporada: temporada.trim(),
        estado,
        fechaEmision: e,
        fechaVencimiento: v,
      });
      Alert.alert('Carnet guardado', 'Se actualizó el carnet de liga.');
      navigation.goBack();
    } catch (err) {
      Alert.alert('No se pudo guardar', err.message);
    } finally {
      setGuardandoCarnet(false);
    }
  };

  return (
    <Screen titulo={doc.jugadorNombre} subtitulo={doc.categoriaNombre} atras>
      <Seccion>Seguro</Seccion>
      <Card>
        <BadgeEstado estado={doc.seguroEstado} />
        <Text style={{ height: 10 }} />
        <Campo label="Número de póliza" value={poliza} onChangeText={setPoliza} placeholder="POL-2026-0001" autoCapitalize="characters" />
        <Campo label="Vigente desde" value={desde} onChangeText={(t) => setDesde(mascaraFecha(t))} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
        <Campo label="Vigente hasta" value={hasta} onChangeText={(t) => setHasta(mascaraFecha(t))} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
        {doc.seguroId && <Boton label="Renovar por un año desde hoy" variante="secundario" icono="refresh-outline" onPress={renovar} style={{ marginBottom: 10 }} />}
        <Boton label={doc.seguroId ? 'Guardar seguro' : 'Cargar seguro'} onPress={guardarSeguro} cargando={guardandoSeguro} />
      </Card>

      <Seccion>Carnet de liga</Seccion>
      <Card>
        <BadgeEstado estado={doc.carnetEstado} prefijo={doc.carnetEstado === 'pendiente' ? 'Carnet' : undefined} />
        <Text style={{ height: 10 }} />
        <Text style={ui.label}>Estado del trámite</Text>
        <Chips valor={estado} onChange={setEstado} opciones={ESTADOS_CARNET} />
        <Text style={{ height: 10 }} />
        <Campo label="Número de carnet" value={numero} onChangeText={setNumero} placeholder="LCH-00001" autoCapitalize="characters" />
        <Campo label="Temporada" value={temporada} onChangeText={setTemporada} keyboardType="number-pad" placeholder="2026" />
        <Campo label="Fecha de emisión" value={emision} onChangeText={(t) => setEmision(mascaraFecha(t))} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
        <Campo label="Fecha de vencimiento" value={vencimiento} onChangeText={(t) => setVencimiento(mascaraFecha(t))} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
        <Boton label={doc.carnetId ? 'Guardar carnet' : 'Cargar carnet'} onPress={guardarCarnet} cargando={guardandoCarnet} />
      </Card>
    </Screen>
  );
}
