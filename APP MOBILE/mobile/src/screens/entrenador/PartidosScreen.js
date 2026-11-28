// E3 — Partidos (entrenador: pestaña · administración: desde el Panel)
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, BadgeEstado, Card, Cargando, Chips, ErrorCarga, HeaderBtn, Screen, Seccion, Vacio, styles as ui } from '../../components/ui';
import { categoriasService, getUsuario, partidosService } from '../../services/api';
import { colors } from '../../theme';
import { desenlace, fmtFechaLarga, textoResultado } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

const TONO = { G: 'ok', E: 'neutro', P: 'danger' };
const TEXTO = { G: 'Ganado', E: 'Empate', P: 'Perdido' };

export default function PartidosScreen({ navigation }) {
  const esEntrenador = getUsuario()?.rol === 'entrenador';
  const [categoriaId, setCategoriaId] = useState(null);

  const { data, error, cargando, refrescando, recargar } = useCarga(async () => {
    const [partidos, categorias] = await Promise.all([partidosService.getAll({ categoriaId }), categoriasService.getAll()]);
    return { partidos, categorias };
  }, [categoriaId]);

  const nuevo = <HeaderBtn label="+ Nuevo" onPress={() => navigation.navigate('PartidoForm', { categoriaId })} />;
  const base = { titulo: 'Partidos', tab: esEntrenador ? 'Partidos' : undefined, atras: !esEntrenador };

  if (cargando) return <Screen {...base}><Cargando /></Screen>;
  if (error) return <Screen {...base}><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const { partidos, categorias } = data;
  // La API los trae del más nuevo al más viejo: los programados se muestran con el más cercano primero
  const programados = partidos.filter((p) => p.estado === 'programado').reverse();
  const jugados = partidos.filter((p) => p.estado !== 'programado');

  return (
    <Screen {...base} subtitulo="Liga y amistosos" derecha={nuevo} onRefresh={recargar} refreshing={refrescando}>
      <View style={{ marginBottom: 12 }}>
        <Chips scroll valor={categoriaId} onChange={setCategoriaId}
          opciones={[{ valor: null, label: 'Todas' }, ...categorias.map((c) => ({ valor: c.id, label: c.nombre }))]} />
      </View>

      {partidos.length === 0 && <Vacio texto="Todavía no hay partidos cargados. Agregá uno con «+ Nuevo»." icono="football-outline" />}

      {programados.length > 0 && (
        <>
          <Seccion>Programados</Seccion>
          <Card style={{ paddingVertical: 4 }}>
            {programados.map((p, i) => (
              <TouchableOpacity key={p.id} style={[ui.item, i > 0 && ui.itemBorde]} activeOpacity={0.7}
                onPress={() => navigation.navigate('Resultado', { partidoId: p.id })}>
                <View style={{ flex: 1 }}>
                  <Text style={ui.titulo}>{p.categoriaNombre} vs {p.rival}</Text>
                  <Text style={[ui.sub, { marginBottom: 6 }]}>{fmtFechaLarga(p.fecha)} · {p.hora} · {p.lugar === 'local' ? 'Local' : 'Visitante'}</Text>
                  <BadgeEstado estado={p.tipo} />
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>Cargar resultado</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.primary} />
                </View>
              </TouchableOpacity>
            ))}
          </Card>
        </>
      )}

      {jugados.length > 0 && (
        <>
          <Seccion>Resultados</Seccion>
          <Card style={{ paddingVertical: 4 }}>
            {jugados.map((p, i) => (
              <TouchableOpacity key={p.id} style={[ui.item, i > 0 && ui.itemBorde]} activeOpacity={0.7}
                onPress={() => p.estado === 'jugado' && navigation.navigate('Resultado', { partidoId: p.id })}>
                <View style={{ flex: 1 }}>
                  <Text style={ui.titulo}>{p.estado === 'jugado' ? textoResultado(p) : `${p.categoriaNombre} vs ${p.rival}`}</Text>
                  <Text style={ui.sub}>{p.categoriaNombre} · {fmtFechaLarga(p.fecha)} · {p.tipo === 'liga' ? 'Liga' : 'Amistoso'}</Text>
                  {!!p.goleadoresTexto && <Text style={ui.sub}>⚽ {p.goleadoresTexto}</Text>}
                </View>
                {p.estado === 'jugado'
                  ? <Badge texto={TEXTO[desenlace(p)]} tono={TONO[desenlace(p)]} />
                  : <BadgeEstado estado={p.estado} />}
              </TouchableOpacity>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
