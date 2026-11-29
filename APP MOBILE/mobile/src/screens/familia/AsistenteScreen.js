// F4 — Asistente IA: responde consultas de la familia usando solo los datos de sus hijos
import { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/ui';
import { iaService } from '../../services/api';
import { colors, radius } from '../../theme';

const SUGERENCIAS = ['¿Estoy al día con la cuota?', '¿Cuándo juega mi hijo?', '¿Vence pronto el seguro?', '¿Cómo viene la asistencia?'];

const BIENVENIDA = {
  id: 'bienvenida',
  rol: 'assistant',
  texto: '¡Hola! Soy el asistente de Unión del Sur. Puedo contarte sobre las cuotas, los próximos partidos, el seguro y el carnet de tus hijos. ¿Qué querés saber?',
};

export default function AsistenteScreen() {
  const [mensajes, setMensajes] = useState([BIENVENIDA]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const lista = useRef(null);

  const enviar = async (pregunta = texto) => {
    const consulta = pregunta.trim();
    if (!consulta || enviando) return;

    // Historial que viaja al backend: la conversación previa sin el saludo inicial
    const historial = mensajes.filter((m) => m.id !== 'bienvenida' && !m.error).map((m) => ({ rol: m.rol, texto: m.texto }));

    setMensajes((m) => [...m, { id: `u${Date.now()}`, rol: 'user', texto: consulta }]);
    setTexto('');
    setEnviando(true);
    try {
      const res = await iaService.chat(consulta, historial);
      setMensajes((m) => [...m, { id: `a${Date.now()}`, rol: 'assistant', texto: res.respuesta, sinIa: !res.generadoPorIa }]);
    } catch (e) {
      setMensajes((m) => [...m, { id: `e${Date.now()}`, rol: 'assistant', texto: `No pude responder: ${e.message}`, error: true }]);
    } finally {
      setEnviando(false);
    }
  };

  const renderMensaje = ({ item }) => {
    const propio = item.rol === 'user';
    return (
      <View style={[s.burbuja, propio ? s.propia : s.ajena, item.error && s.error]}>
        <Text style={[s.texto, propio && { color: colors.white }]}>{item.texto}</Text>
        {item.sinIa && <Text style={s.pie}>Respuesta automática (sin IA configurada)</Text>}
      </View>
    );
  };

  return (
    <Screen titulo="Asistente" subtitulo="Consultas sobre tus hijos" tab="Asistente" scroll={false}>
      <FlatList
        ref={lista}
        data={mensajes}
        keyExtractor={(m) => m.id}
        renderItem={renderMensaje}
        contentContainerStyle={{ padding: 14, paddingBottom: 8 }}
        onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}
        ListFooterComponent={enviando ? (
          <View style={[s.burbuja, s.ajena, { flexDirection: 'row', alignItems: 'center' }]}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[s.texto, { marginLeft: 8, color: colors.muted }]}>Escribiendo…</Text>
          </View>
        ) : null}
      />

      {mensajes.length === 1 && (
        <View style={s.sugerencias}>
          {SUGERENCIAS.map((q) => (
            <TouchableOpacity key={q} style={s.sugerencia} onPress={() => enviar(q)}>
              <Text style={s.sugerenciaText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={s.barra}>
        <TextInput style={s.input} value={texto} onChangeText={setTexto} placeholder="Escribí tu consulta…" placeholderTextColor="#B9B4C4"
          multiline maxLength={400} />
        <TouchableOpacity style={[s.enviar, (!texto.trim() || enviando) && { opacity: 0.45 }]} onPress={() => enviar()} disabled={!texto.trim() || enviando}>
          <Ionicons name="send" size={19} color={colors.white} />
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  burbuja: { maxWidth: '86%', borderRadius: radius.lg, paddingHorizontal: 13, paddingVertical: 10, marginBottom: 8 },
  propia: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  ajena: { alignSelf: 'flex-start', backgroundColor: colors.white, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border },
  error: { backgroundColor: colors.dangerSoft, borderColor: colors.dangerSoft },
  texto: { fontSize: 15, lineHeight: 21, color: colors.text },
  pie: { fontSize: 11, color: colors.muted, marginTop: 6 },
  sugerencias: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 14, paddingBottom: 10 },
  sugerencia: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 },
  sugerenciaText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  barra: { flexDirection: 'row', alignItems: 'flex-end', padding: 10, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, maxHeight: 110, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 9, fontSize: 15, color: colors.text, backgroundColor: colors.bg },
  enviar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
});
