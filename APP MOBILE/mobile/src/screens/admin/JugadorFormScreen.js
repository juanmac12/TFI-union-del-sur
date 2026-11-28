// A5 — Alta y edición de jugador (con vínculo familiar para el descuento por hermanos)
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { Boton, Campo, Card, Chips, Screen, Seccion, styles as ui } from '../../components/ui';
import { categoriasService, jugadoresService } from '../../services/api';
import { colors, radius } from '../../theme';
import { fechaAIso, fmtFecha, mascaraFecha } from '../../utils/formato';

export default function JugadorFormScreen({ route, navigation }) {
  const { categoriaId: categoriaInicial, jugador } = route.params;
  const editando = !!jugador;
  const teniaGrupo = editando && !!jugador.grupoFamiliarId;

  const [nombre, setNombre] = useState(jugador?.nombre ?? '');
  const [apellido, setApellido] = useState(jugador?.apellido ?? '');
  const [dni, setDni] = useState(jugador?.dni ?? '');
  const [fecha, setFecha] = useState(jugador ? fmtFecha(jugador.fechaNacimiento) : '');
  const [categoriaId, setCategoriaId] = useState(jugador?.categoriaId ?? categoriaInicial);
  const [categorias, setCategorias] = useState([]);

  // Vínculo familiar: 'ninguno' | 'nuevo' | 'hermano' | 'actual' (solo al editar un jugador que ya tiene familia)
  const [modoGrupo, setModoGrupo] = useState(teniaGrupo ? 'actual' : 'ninguno');
  const [contacto, setContacto] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [busqGrupo, setBusqGrupo] = useState('');
  const [grupos, setGrupos] = useState([]);
  const [grupoSel, setGrupoSel] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    categoriasService.getAll().then(setCategorias).catch(() => {});
  }, []);

  // Búsqueda de familias con un pequeño retardo para no consultar en cada tecla
  useEffect(() => {
    if (modoGrupo !== 'hermano') return undefined;
    setBuscando(true);
    const t = setTimeout(async () => {
      try {
        setGrupos(await jugadoresService.getGrupos(busqGrupo.trim()));
      } catch {
        setGrupos([]);
      } finally {
        setBuscando(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [modoGrupo, busqGrupo]);

  const guardar = async () => {
    if (!nombre.trim() || !apellido.trim() || !dni.trim()) {
      return Alert.alert('Faltan datos', 'Nombre, apellido y DNI son obligatorios');
    }
    const iso = fechaAIso(fecha);
    if (!iso) return Alert.alert('Fecha inválida', 'Usá el formato DD/MM/AAAA');
    if (!categoriaId) return Alert.alert('Faltan datos', 'Elegí la categoría');

    const payload = { nombre: nombre.trim(), apellido: apellido.trim(), dni: dni.trim(), fechaNacimiento: iso, categoriaId };

    if (modoGrupo === 'nuevo') {
      if (!contacto.trim()) return Alert.alert('Faltan datos', 'Ingresá el nombre del contacto familiar');
      payload.grupoFamiliar = { nombreContacto: contacto.trim(), telefono: telefono.trim(), email: email.trim() };
    } else if (modoGrupo === 'hermano') {
      if (!grupoSel) return Alert.alert('Elegí un hermano', 'Seleccioná la familia con la que vincular al jugador');
      payload.grupoFamiliarId = grupoSel.grupoId;
    }

    setGuardando(true);
    try {
      if (editando) await jugadoresService.actualizar(jugador.id, payload);
      else await jugadoresService.crear(payload);
      navigation.goBack();
    } catch (e) {
      Alert.alert('No se pudo guardar', e.message);
    } finally {
      setGuardando(false);
    }
  };

  const modos = [
    teniaGrupo ? { valor: 'actual', label: 'Mantener' } : { valor: 'ninguno', label: 'Sin vínculo' },
    { valor: 'hermano', label: 'Es hermano de…' },
    { valor: 'nuevo', label: 'Familia nueva' },
  ];

  return (
    <Screen titulo={editando ? 'Editar jugador' : 'Nuevo jugador'} atras="Cancelar">
      <Seccion>Datos del jugador</Seccion>
      <Card>
        <Campo label="Nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre" />
        <Campo label="Apellido" value={apellido} onChangeText={setApellido} placeholder="Apellido" />
        <Campo label="DNI" value={dni} onChangeText={(t) => setDni(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="Sin puntos" />
        <Campo label="Fecha de nacimiento" value={fecha} onChangeText={(t) => setFecha(mascaraFecha(t))} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
        <Text style={ui.label}>Categoría (se valida contra el año de nacimiento)</Text>
        <Chips scroll valor={categoriaId} onChange={setCategoriaId}
          opciones={categorias.map((c) => ({ valor: c.id, label: `${c.nombre} (${c.anioNacimientoDesde}–${c.anioNacimientoHasta})` }))} />
      </Card>

      <Seccion>Vínculo familiar</Seccion>
      <Card>
        {teniaGrupo && <Text style={[ui.sub, { marginBottom: 8 }]}>Familia actual: {jugador.grupoFamiliarContacto}</Text>}
        <Chips valor={modoGrupo} onChange={setModoGrupo} opciones={modos} />

        {modoGrupo === 'nuevo' && (
          <View style={{ marginTop: 12 }}>
            <Campo label="Contacto (madre/padre/tutor)" value={contacto} onChangeText={setContacto} placeholder="Nombre y apellido" />
            <Campo label="Teléfono" value={telefono} onChangeText={setTelefono} keyboardType="phone-pad" placeholder="Opcional" />
            <Campo label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="Opcional" />
          </View>
        )}

        {modoGrupo === 'hermano' && (
          <View style={{ marginTop: 12 }}>
            <Campo label="Buscar hermano o familia" value={busqGrupo} onChangeText={setBusqGrupo} placeholder="Nombre, apellido, DNI o contacto" />
            {buscando && <ActivityIndicator color={colors.primary} style={{ marginTop: 6 }} />}
            {!buscando && grupos.length === 0 && <Text style={ui.sub}>No se encontraron familias.</Text>}
            {grupos.map((g) => {
              const on = grupoSel?.grupoId === g.grupoId;
              return (
                <TouchableOpacity key={g.grupoId} onPress={() => setGrupoSel(g)}
                  style={{ borderWidth: 1, borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.primarySoft : colors.white, borderRadius: radius.md, padding: 10, marginTop: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>{g.nombreContacto}</Text>
                  <Text style={ui.sub}>{g.integrantes}</Text>
                </TouchableOpacity>
              );
            })}
            {grupoSel && (
              <Text style={{ fontSize: 13, color: colors.ok, marginTop: 10, fontWeight: '600' }}>
                Se vinculará con la familia de {grupoSel.nombreContacto} (10% de descuento por hermanos)
              </Text>
            )}
          </View>
        )}
      </Card>

      <Boton label={editando ? 'Guardar cambios' : 'Registrar jugador'} onPress={guardar} cargando={guardando} />
    </Screen>
  );
}
