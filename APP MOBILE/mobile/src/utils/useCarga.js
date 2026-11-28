import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Carga datos de la API cada vez que la pantalla toma foco (así se actualiza al volver de un formulario).
// fn: función async que devuelve los datos · deps: valores de los que depende (filtros)
export function useCarga(fn, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async (esRefresh = false) => {
    if (esRefresh) setRefrescando(true);
    try {
      setData(await fn());
      setError(null);
    } catch (e) {
      setError(e.message || 'No se pudieron cargar los datos');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  return { data, setData, error, cargando, refrescando, recargar: () => cargar(true) };
}
