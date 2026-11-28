// A3 — Jugadores (padrón de una categoría). También la usa el entrenador, en modo solo lectura.
import { useState } from 'react';
import { FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Cargando, ErrorCarga, HeaderBtn, Screen, Vacio, styles as ui } from '../../components/ui';
import { getUsuario, jugadoresService } from '../../services/api';
import { colors } from '../../theme';
import { calcularEdad, iniciales } from '../../utils/formato';
import { useCarga } from '../../utils/useCarga';

export default function JugadoresScreen({ route, navigation }) {
  const { categoriaId, categoriaNombre } = route.params;
  const esAdmin = getUsuario()?.rol === 'admin';
  const [busqueda, setBusqueda] = useState('');

  const { data, error, cargando, refrescando, recargar } = useCarga(() => jugadoresService.getPorCategoria(categoriaId), [categoriaId]);
  const jugadores = data ?? [];

  const q = busqueda.trim().toLowerCase();
  const filtrados = jugadores.filter((j) => !q || `${j.nombre} ${j.apellido}`.toLowerCase().includes(q) || j.dni?.includes(q));

  const nuevo = esAdmin ? <HeaderBtn label="+ Nuevo" onPress={() => navigation.navigate('JugadorForm', { categoriaId })} /> : null;

  return (
    <Screen titulo={categoriaNombre} subtitulo={cargando ? '' : `${jugadores.length} jugador${jugadores.length !== 1 ? 'es' : ''}`}
      atras derecha={nuevo} scroll={false}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <TextInput style={ui.input} placeholder="Buscar por nombre o DNI..." placeholderTextColor="#B9B4C4"
          value={busqueda} onChangeText={setBusqueda} clearButtonMode="while-editing" />
      </View>

      {cargando ? <Cargando /> : error ? <ErrorCarga mensaje={error} onReintentar={recargar} /> : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          refreshing={refrescando}
          onRefresh={recargar}
          ListEmptyComponent={<Vacio texto={q ? 'Sin resultados para esa búsqueda' : 'No hay jugadores en esta categoría'} icono="people-outline" />}
          renderItem={({ item }) => (
            <TouchableOpacity style={[ui.card, ui.row, { marginBottom: 8, paddingVertical: 11 }]} activeOpacity={0.75}
              onPress={() => navigation.navigate('JugadorDetalle', { jugadorId: item.id })}>
              <Avatar texto={iniciales(item.nombre, item.apellido)} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={ui.titulo}>{item.apellido}, {item.nombre}</Text>
                <Text style={ui.sub}>
                  DNI {item.dni} · {calcularEdad(item.fechaNacimiento)} años
                  {item.cantHermanos > 0 ? ` · ${item.cantHermanos} hermano${item.cantHermanos > 1 ? 's' : ''}` : ''}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.border} />
            </TouchableOpacity>
          )}
        />
      )}
    </Screen>
  );
}
