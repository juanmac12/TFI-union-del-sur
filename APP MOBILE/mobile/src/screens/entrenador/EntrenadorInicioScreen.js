// E1 — Inicio entrenador: sus categorías y los próximos partidos
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BadgeEstado, Boton, Card, Cargando, ErrorCarga, Screen, Seccion, Vacio, styles as ui } from '../../components/ui';
import { categoriasService, getUsuario, partidosService } from '../../services/api';
import { colors } from '../../theme';
import { fmtFechaLarga, hoyIso } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

export default function EntrenadorInicioScreen({ navigation }) {
  const { data, error, cargando, refrescando, recargar } = useCarga(async () => {
    const [categorias, programados] = await Promise.all([
      categoriasService.getAll(),
      partidosService.getAll({ estado: 'programado' }),
    ]);
    const hoy = hoyIso();
    const proximos = programados.filter((p) => p.fecha.slice(0, 10) >= hoy).reverse(); // el más cercano primero
    return { categorias, proximos };
  });

  if (cargando) return <Screen titulo="Inicio" tab="EntrenadorInicio"><Cargando /></Screen>;
  if (error) return <Screen titulo="Inicio" tab="EntrenadorInicio"><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const { categorias, proximos } = data;

  return (
    <Screen titulo="Inicio" subtitulo={`Hola, ${getUsuario()?.nombre ?? ''}`} tab="EntrenadorInicio" onRefresh={recargar} refreshing={refrescando}>
      <Seccion>Mis categorías</Seccion>
      {categorias.length === 0 && (
        <Vacio texto="Todavía no tenés categorías asignadas. Pedile a Administración que te asigne una." icono="people-outline" />
      )}
      {categorias.map((c) => (
        <Card key={c.id}>
          <View style={ui.rowBetween}>
            <View>
              <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>{c.nombre}</Text>
              <Text style={ui.sub}>Nacidos {c.anioNacimientoDesde}–{c.anioNacimientoHasta} · {c.cantJugadores} jugadores</Text>
            </View>
            <Ionicons name="shirt-outline" size={26} color={colors.primary} />
          </View>
          <View style={[ui.row, { gap: 8, marginTop: 12 }]}>
            <Boton label="Asistencia" icono="checkbox-outline" style={{ flex: 1, paddingVertical: 10 }}
              onPress={() => navigation.navigate('Asistencia', { categoriaId: c.id })} />
            <Boton label="Plantel" icono="people-outline" variante="secundario" style={{ flex: 1, paddingVertical: 10 }}
              onPress={() => navigation.navigate('Jugadores', { categoriaId: c.id, categoriaNombre: c.nombre })} />
          </View>
        </Card>
      ))}

      <Seccion>Próximos partidos</Seccion>
      <Card style={{ paddingVertical: 4 }}>
        {proximos.length === 0 && <Text style={[ui.sub, { paddingVertical: 10 }]}>No hay partidos programados.</Text>}
        {proximos.slice(0, 5).map((p, i) => (
          <View key={p.id} style={[ui.item, i > 0 && ui.itemBorde]}>
            <View style={{ flex: 1 }}>
              <Text style={ui.titulo}>{p.categoriaNombre} vs {p.rival}</Text>
              <Text style={ui.sub}>{fmtFechaLarga(p.fecha)} · {p.hora} · {p.lugar === 'local' ? 'Local' : 'Visitante'}</Text>
            </View>
            <BadgeEstado estado={p.tipo} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
