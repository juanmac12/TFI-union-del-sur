// A2 — Categorías
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Cargando, ErrorCarga, HeaderBtn, Screen, Vacio, styles as ui } from '../../components/ui';
import { categoriasService } from '../../services/api';
import { colors } from '../../theme';
import { fmtPeso } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

export default function CategoriasScreen({ navigation }) {
  const { data: categorias, error, cargando, refrescando, recargar } = useCarga(() => categoriasService.getAll());

  const nueva = <HeaderBtn label="+ Nueva" onPress={() => navigation.navigate('CategoriaForm', {})} />;

  if (cargando) return <Screen titulo="Categorías" tab="Categorias"><Cargando /></Screen>;
  if (error) return <Screen titulo="Categorías" tab="Categorias"><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  return (
    <Screen titulo="Categorías" subtitulo="Padrón de jugadores por categoría" tab="Categorias" derecha={nueva}
      onRefresh={recargar} refreshing={refrescando}>
      {categorias.length === 0 && <Vacio texto="Todavía no hay categorías. Creá la primera con «+ Nueva»." />}

      {categorias.length > 0 && (
        <Card style={{ paddingVertical: 4 }}>
          {categorias.map((c, i) => (
            <View key={c.id} style={[ui.item, i > 0 && ui.itemBorde]}>
              <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.7}
                onPress={() => navigation.navigate('Jugadores', { categoriaId: c.id, categoriaNombre: c.nombre })}>
                <Text style={ui.titulo}>{c.nombre} <Text style={{ fontSize: 13, color: colors.muted, fontWeight: '400' }}>
                  ({c.anioNacimientoDesde}–{c.anioNacimientoHasta})</Text></Text>
                <Text style={ui.sub}>DT: {c.entrenadorNombre || 'sin asignar'} · {c.cantJugadores} jugadores</Text>
                <Text style={[ui.sub, { color: colors.primary, fontWeight: '600' }]}>Cuota mensual {fmtPeso(c.montoCuota)}</Text>
              </TouchableOpacity>
              <TouchableOpacity hitSlop={10} style={{ padding: 6 }} onPress={() => navigation.navigate('CategoriaForm', { categoria: c })}>
                <Ionicons name="create-outline" size={21} color={colors.primary} />
              </TouchableOpacity>
              <Ionicons name="chevron-forward" size={18} color={colors.border} />
            </View>
          ))}
        </Card>
      )}

      <Text style={ui.nota}>
        Tocá una categoría para ver su padrón. Con el lápiz se edita el nombre, el rango de años, el monto de la cuota y el entrenador asignado.
      </Text>
    </Screen>
  );
}
