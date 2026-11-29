import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { cargarSesion, inicioDeRol, navigationRef } from './src/services/api';
import { colors } from './src/theme';

import LoginScreen from './src/screens/LoginScreen';
// Administración
import PanelScreen from './src/screens/admin/PanelScreen';
import CategoriasScreen from './src/screens/admin/CategoriasScreen';
import CategoriaFormScreen from './src/screens/admin/CategoriaFormScreen';
import JugadoresScreen from './src/screens/admin/JugadoresScreen';
import JugadorDetalleScreen from './src/screens/admin/JugadorDetalleScreen';
import JugadorFormScreen from './src/screens/admin/JugadorFormScreen';
import CuotasScreen from './src/screens/admin/CuotasScreen';
import RegistrarPagoScreen from './src/screens/admin/RegistrarPagoScreen';
import DocumentacionScreen from './src/screens/admin/DocumentacionScreen';
import DocumentacionFormScreen from './src/screens/admin/DocumentacionFormScreen';
import RecordatorioIAScreen from './src/screens/admin/RecordatorioIAScreen';
// Entrenador (Asistencia y Partidos también las usa Administración desde el Panel)
import EntrenadorInicioScreen from './src/screens/entrenador/EntrenadorInicioScreen';
import AsistenciaScreen from './src/screens/entrenador/AsistenciaScreen';
import PartidosScreen from './src/screens/entrenador/PartidosScreen';
import PartidoFormScreen from './src/screens/entrenador/PartidoFormScreen';
import ResultadoScreen from './src/screens/entrenador/ResultadoScreen';
// Familia
import FamiliaInicioScreen from './src/screens/familia/FamiliaInicioScreen';
import EstadoCuentaScreen from './src/screens/familia/EstadoCuentaScreen';
import FamiliaPartidosScreen from './src/screens/familia/FamiliaPartidosScreen';
import AsistenteScreen from './src/screens/familia/AsistenteScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  // undefined = todavía leyendo la sesión guardada · null = sin sesión
  const [usuario, setUsuario] = useState(undefined);

  useEffect(() => {
    cargarSesion().then(setUsuario).catch(() => setUsuario(null));
  }, []);

  if (usuario === undefined) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary }}>
        <ActivityIndicator size="large" color={colors.white} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator
          initialRouteName={usuario ? inicioDeRol(usuario.rol) : 'Login'}
          screenOptions={{ headerShown: false, animation: 'fade' }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />

          <Stack.Screen name="Panel" component={PanelScreen} />
          <Stack.Screen name="Categorias" component={CategoriasScreen} />
          <Stack.Screen name="CategoriaForm" component={CategoriaFormScreen} />
          <Stack.Screen name="Jugadores" component={JugadoresScreen} />
          <Stack.Screen name="JugadorDetalle" component={JugadorDetalleScreen} />
          <Stack.Screen name="JugadorForm" component={JugadorFormScreen} />
          <Stack.Screen name="Cuotas" component={CuotasScreen} />
          <Stack.Screen name="RegistrarPago" component={RegistrarPagoScreen} />
          <Stack.Screen name="Documentacion" component={DocumentacionScreen} />
          <Stack.Screen name="DocumentacionForm" component={DocumentacionFormScreen} />
          <Stack.Screen name="RecordatorioIA" component={RecordatorioIAScreen} />

          <Stack.Screen name="EntrenadorInicio" component={EntrenadorInicioScreen} />
          <Stack.Screen name="Asistencia" component={AsistenciaScreen} />
          <Stack.Screen name="Partidos" component={PartidosScreen} />
          <Stack.Screen name="PartidoForm" component={PartidoFormScreen} />
          <Stack.Screen name="Resultado" component={ResultadoScreen} />

          <Stack.Screen name="FamiliaInicio" component={FamiliaInicioScreen} />
          <Stack.Screen name="EstadoCuenta" component={EstadoCuentaScreen} />
          <Stack.Screen name="FamiliaPartidos" component={FamiliaPartidosScreen} />
          <Stack.Screen name="Asistente" component={AsistenteScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
