// F3 — Partidos y resultados de las categorías de los hijos
import { Text, View } from 'react-native';
import { Badge, BadgeEstado, Card, Cargando, ErrorCarga, Screen, Seccion, styles as ui } from '../../components/ui';
import { partidosService } from '../../services/api';
import { desenlace, fmtFechaLarga, hoyIso, textoResultado } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

const TONO = { G: 'ok', E: 'neutro', P: 'danger' };
const TEXTO = { G: 'Ganó', E: 'Empató', P: 'Perdió' };

export default function FamiliaPartidosScreen() {
  // El backend ya filtra por las categorías de los hijos de esta familia
  const { data, error, cargando, refrescando, recargar } = useCarga(() => partidosService.getAll());

  if (cargando) return <Screen titulo="Partidos" tab="FamiliaPartidos"><Cargando /></Screen>;
  if (error) return <Screen titulo="Partidos" tab="FamiliaPartidos"><ErrorCarga mensaje={error} onReintentar={recargar} /></Screen>;

  const hoy = hoyIso();
  const proximos = data.filter((p) => p.estado === 'programado' && p.fecha.slice(0, 10) >= hoy).reverse();
  const jugados = data.filter((p) => p.estado === 'jugado');
  const suspendidos = data.filter((p) => p.estado === 'suspendido');

  return (
    <Screen titulo="Partidos" subtitulo="Fixture y resultados" tab="FamiliaPartidos" onRefresh={recargar} refreshing={refrescando}>
      <Seccion>Próximos partidos</Seccion>
      <Card style={{ paddingVertical: 4 }}>
        {proximos.length === 0 && <Text style={[ui.sub, { paddingVertical: 10 }]}>No hay partidos programados por ahora.</Text>}
        {proximos.map((p, i) => (
          <View key={p.id} style={[ui.item, i > 0 && ui.itemBorde]}>
            <View style={{ flex: 1 }}>
              <Text style={ui.titulo}>{p.categoriaNombre} vs {p.rival}</Text>
              <Text style={ui.sub}>{fmtFechaLarga(p.fecha)} · {p.hora} · {p.lugar === 'local' ? 'De local' : 'De visitante'}</Text>
            </View>
            <BadgeEstado estado={p.tipo} />
          </View>
        ))}
      </Card>

      <Seccion>Resultados</Seccion>
      <Card style={{ paddingVertical: 4 }}>
        {jugados.length === 0 && <Text style={[ui.sub, { paddingVertical: 10 }]}>Todavía no hay resultados cargados.</Text>}
        {jugados.map((p, i) => (
          <View key={p.id} style={[ui.item, i > 0 && ui.itemBorde]}>
            <View style={{ flex: 1 }}>
              <Text style={ui.titulo}>{textoResultado(p)}</Text>
              <Text style={ui.sub}>{p.categoriaNombre} · {fmtFechaLarga(p.fecha)} · {p.tipo === 'liga' ? 'Liga' : 'Amistoso'}</Text>
              {!!p.goleadoresTexto && <Text style={ui.sub}>⚽ {p.goleadoresTexto}</Text>}
            </View>
            <Badge texto={TEXTO[desenlace(p)]} tono={TONO[desenlace(p)]} />
          </View>
        ))}
      </Card>

      {suspendidos.length > 0 && (
        <>
          <Seccion>Suspendidos</Seccion>
          <Card style={{ paddingVertical: 4 }}>
            {suspendidos.map((p, i) => (
              <View key={p.id} style={[ui.item, i > 0 && ui.itemBorde]}>
                <View style={{ flex: 1 }}>
                  <Text style={ui.titulo}>{p.categoriaNombre} vs {p.rival}</Text>
                  <Text style={ui.sub}>{fmtFechaLarga(p.fecha)}</Text>
                </View>
                <BadgeEstado estado="suspendido" />
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
