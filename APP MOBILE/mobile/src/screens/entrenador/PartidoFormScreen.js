// E3 — Programar un partido (liga o amistoso)
import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { Boton, Campo, Card, Chips, Screen, Seccion, styles as ui } from '../../components/ui';
import { categoriasService, partidosService } from '../../services/api';
import { fechaAIso, horaValida, mascaraFecha, mascaraHora } from '../../utils/formato';

const LUGARES = [{ valor: 'local', label: 'Local' }, { valor: 'visitante', label: 'Visitante' }];
const TIPOS = [{ valor: 'liga', label: 'Liga (fin de semana)' }, { valor: 'amistoso', label: 'Amistoso' }];

export default function PartidoFormScreen({ route, navigation }) {
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState(route.params?.categoriaId ?? null);
  const [rival, setRival] = useState('');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('10:00');
  const [lugar, setLugar] = useState('local');
  const [tipo, setTipo] = useState('liga');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    categoriasService.getAll().then((cats) => {
      setCategorias(cats);
      if (cats.length === 1) setCategoriaId(cats[0].id);
    }).catch(() => {});
  }, []);

  const guardar = async () => {
    const iso = fechaAIso(fecha);
    if (!categoriaId) return Alert.alert('Faltan datos', 'Elegí la categoría');
    if (!rival.trim()) return Alert.alert('Faltan datos', 'Ingresá el nombre del rival');
    if (!iso) return Alert.alert('Fecha inválida', 'Usá el formato DD/MM/AAAA');
    if (!horaValida(hora)) return Alert.alert('Hora inválida', 'Usá el formato HH:MM (por ejemplo 10:30)');

    setGuardando(true);
    try {
      await partidosService.crear({ categoriaId, rival: rival.trim(), fecha: iso, hora, lugar, tipo });
      navigation.goBack();
    } catch (e) {
      Alert.alert('No se pudo guardar', e.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Screen titulo="Nuevo partido" atras="Cancelar">
      <Seccion>Categoría</Seccion>
      <Card>
        <Chips valor={categoriaId} onChange={setCategoriaId} opciones={categorias.map((c) => ({ valor: c.id, label: c.nombre }))} />
      </Card>

      <Seccion>Datos del partido</Seccion>
      <Card>
        <Campo label="Rival" value={rival} onChangeText={setRival} placeholder="Nombre del club rival" />
        <Campo label="Fecha" value={fecha} onChangeText={(t) => setFecha(mascaraFecha(t))} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
        <Campo label="Hora" value={hora} onChangeText={(t) => setHora(mascaraHora(t))} keyboardType="number-pad" placeholder="HH:MM" />
        <Text style={ui.label}>Condición</Text>
        <Chips valor={lugar} onChange={setLugar} opciones={LUGARES} />
        <Text style={[ui.label, { marginTop: 12 }]}>Tipo de partido</Text>
        <Chips valor={tipo} onChange={setTipo} opciones={TIPOS} />
      </Card>

      <Boton label="Programar partido" onPress={guardar} cargando={guardando} />
    </Screen>
  );
}
