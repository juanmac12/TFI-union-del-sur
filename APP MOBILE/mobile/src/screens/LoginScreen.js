// 00 — Login
import { useState } from 'react';
import {
  Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { Boton, Campo, Card } from '../components/ui';
import { authService, getServidor, inicioDeRol, setServidor } from '../services/api';
import { colors, radius } from '../theme';

// Cuentas demo que crea el backend al arrancar (todas con la misma contraseña)
const DEMO = [
  { label: 'Administración', email: 'admin@uniondelsur.com' },
  { label: 'Entrenador', email: 'lucas@uniondelsur.com' },
  { label: 'Familia', email: 'juan@mail.com' },
];
const PASSWORD_DEMO = 'Admin123!';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [verServidor, setVerServidor] = useState(false);
  const [servidor, setServidorTxt] = useState(getServidor());

  const ingresar = async (mail = email, pass = password) => {
    if (!mail.trim() || !pass.trim()) {
      Alert.alert('Faltan datos', 'Completá el correo y la contraseña');
      return;
    }
    setLoading(true);
    try {
      if (verServidor) await setServidor(servidor);
      const usuario = await authService.login(mail.trim().toLowerCase(), pass);
      navigation.reset({ index: 0, routes: [{ name: inicioDeRol(usuario.rol) }] });
    } catch (e) {
      Alert.alert('No se pudo ingresar', e.message);
    } finally {
      setLoading(false);
    }
  };

  const entrarComo = (mail) => {
    setEmail(mail);
    setPassword(PASSWORD_DEMO);
    ingresar(mail, PASSWORD_DEMO);
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.hero}>
          <Image source={require('../../assets/logo.png')} style={s.logo} resizeMode="contain" />
          <Text style={s.club}>Unión del Sur</Text>
          <Text style={s.sub}>Fundación Unión del Sur · Fútbol formativo</Text>
        </View>

        <Card>
          <Campo label="Correo electrónico" value={email} onChangeText={setEmail} placeholder="nombre@correo.com"
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
          <Campo label="Contraseña" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
          <Boton label="Ingresar" onPress={() => ingresar()} cargando={loading} style={{ marginTop: 4 }} />
          <Text style={s.hint}>Cada cuenta tiene un único rol; la app muestra solo las secciones de ese rol.</Text>
        </Card>

        <Card>
          <Text style={s.demoTitle}>Acceso rápido de demostración</Text>
          <View style={s.chips}>
            {DEMO.map((r) => (
              <TouchableOpacity key={r.label} style={s.chip} onPress={() => entrarComo(r.email)} disabled={loading}>
                <Text style={s.chipText}>{r.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <TouchableOpacity onPress={() => setVerServidor(!verServidor)}>
          <Text style={s.servidorLink}>Servidor: {getServidor()} {verServidor ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        {verServidor && (
          <Card>
            <Campo label="Dirección del backend (IP de la PC en la red WiFi)" value={servidor} onChangeText={setServidorTxt}
              placeholder="http://192.168.0.10:5089" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
            <Text style={s.hint}>Se guarda al ingresar. El teléfono y la PC tienen que estar en la misma red.</Text>
          </Card>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 40 },
  hero: { alignItems: 'center', marginBottom: 24 },
  logo: { width: 124, height: 124, marginBottom: 12 },
  club: { fontSize: 26, fontWeight: '800', color: colors.white },
  sub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4, textAlign: 'center' },
  hint: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 17, marginTop: 10 },
  demoTitle: { fontSize: 13, color: colors.muted, marginBottom: 10, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  servidorLink: { color: 'rgba(255,255,255,0.7)', fontSize: 12, textAlign: 'center', marginVertical: 8 },
});
