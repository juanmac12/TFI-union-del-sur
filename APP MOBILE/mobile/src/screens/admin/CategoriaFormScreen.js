// A2 — Alta y edición de categoría (nombre, rango de años, cuota y entrenador)
import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { Boton, Campo, Card, Chips, Screen, Seccion, styles as ui } from '../../components/ui';
import { categoriasService, usuariosService } from '../../services/api';

export default function CategoriaFormScreen({ route, navigation }) {
  const categoria = route.params?.categoria;
  const editando = !!categoria;

  const [nombre, setNombre] = useState(categoria?.nombre ?? '');
  const [desde, setDesde] = useState(categoria ? String(categoria.anioNacimientoDesde) : '');
  const [hasta, setHasta] = useState(categoria ? String(categoria.anioNacimientoHasta) : '');
  const [monto, setMonto] = useState(categoria ? String(Math.round(categoria.montoCuota)) : '15000');
  const [entrenadorId, setEntrenadorId] = useState(categoria?.entrenadorId ?? null);
  const [entrenadores, setEntrenadores] = useState([]);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    usuariosService.getEntrenadores().then(setEntrenadores).catch(() => setEntrenadores([]));
  }, []);

  const guardar = async () => {
    const anioDesde = Number(desde);
    const anioHasta = Number(hasta);
    if (!nombre.trim()) return Alert.alert('Faltan datos', 'Ingresá el nombre de la categoría');
    if (!anioDesde || !anioHasta || anioDesde < 1990 || anioHasta > 2100) return Alert.alert('Años inválidos', 'Ingresá el rango de años de nacimiento (por ejemplo 2014 a 2015)');
    if (anioDesde > anioHasta) return Alert.alert('Años inválidos', 'El año "desde" no puede ser mayor que el año "hasta"');

    const payload = { nombre: nombre.trim(), anioDesde, anioHasta, entrenadorId, montoCuota: Number(monto) || 0 };
    setGuardando(true);
    try {
      if (editando) await categoriasService.actualizar(categoria.id, payload);
      else await categoriasService.crear(payload);
      navigation.goBack();
    } catch (e) {
      Alert.alert('No se pudo guardar', e.message);
    } finally {
      setGuardando(false);
    }
  };

  const desactivar = () => {
    Alert.alert('Desactivar categoría', `¿Desactivar ${categoria.nombre}? Deja de aparecer en la app.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Desactivar', style: 'destructive',
        onPress: async () => {
          try {
            await categoriasService.eliminar(categoria.id);
            navigation.goBack();
          } catch (e) {
            Alert.alert('No se pudo desactivar', e.message);
          }
        },
      },
    ]);
  };

  return (
    <Screen titulo={editando ? 'Editar categoría' : 'Nueva categoría'} atras="Cancelar">
      <Seccion>Datos de la categoría</Seccion>
      <Card>
        <Campo label="Nombre" value={nombre} onChangeText={setNombre} placeholder="Ej: Sub-12 / 8va" />
        <Campo label="Nacidos desde (año)" value={desde} onChangeText={(t) => setDesde(t.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="2014" />
        <Campo label="Nacidos hasta (año)" value={hasta} onChangeText={(t) => setHasta(t.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="2015" />
        <Campo label="Cuota mensual ($)" value={monto} onChangeText={(t) => setMonto(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="15000" />
      </Card>

      <Seccion>Entrenador asignado</Seccion>
      <Card>
        <Chips valor={entrenadorId} onChange={setEntrenadorId}
          opciones={[{ valor: null, label: 'Sin asignar' }, ...entrenadores.map((e) => ({ valor: e.id, label: e.nombre }))]} />
        <Text style={[ui.nota, { marginTop: 10, marginBottom: 0 }]}>
          El entrenador solo ve en su app las categorías que tiene asignadas. Las cuentas de entrenador se crean desde el panel web (Usuarios).
        </Text>
      </Card>

      <Boton label={editando ? 'Guardar cambios' : 'Crear categoría'} onPress={guardar} cargando={guardando} />
      {editando && <Boton label="Desactivar categoría" variante="peligro" onPress={desactivar} style={{ marginTop: 10 }} />}
    </Screen>
  );
}
