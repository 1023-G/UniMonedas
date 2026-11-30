import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CATEGORIAS_FIJAS, Categoria } from '../constants/theme';

// 5.5 y 5.6 Modelo de datos relacional
export interface Gasto {
  id: string;
  monto: number; // entero en pesos (COP)
  categoria_id: Categoria['id'];
  nota?: string;
  fecha_gasto: string; // ISO
  creado_en: string; // ISO
  semana_inicio: string; // YYYY-MM-DD (lunes de la semana)
  eliminado: boolean; // eliminación lógica
}

export interface PresupuestoSemanal {
  semana_inicio: string;
  monto_limite: number;
}

export interface AvisoEnviado {
  id: string;
  semana_inicio: string;
  umbral: 80 | 100;
  enviado_en: string;
}

export interface TotalCategoria {
  categoria: Categoria;
  total: number;
  porcentaje: number;
}

const KEYS = {
  GASTOS: '@unimonedas_gastos_v1',
  PRESUPUESTOS: '@unimonedas_presupuestos_v1',
  AVISOS: '@unimonedas_avisos_v1',
  PRIVACIDAD: '@unimonedas_privacidad_v1',
};

const PRESUPUESTO_DEFAULT = 100000; // $100.000 COP semanal por defecto

// Calcula el lunes de la semana actual en formato YYYY-MM-DD
export function obtenerSemanaActualISO(fecha = new Date()): string {
  const d = new Date(fecha);
  const dia = d.getDay(); // 0 domingo .. 6 sabado
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1);
  const lunes = new Date(d.setDate(diff));
  const yyyy = lunes.getFullYear();
  const mm = String(lunes.getMonth() + 1).padStart(2, '0');
  const dd = String(lunes.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

interface UniMonedasContextType {
  semanaActual: string;
  gastosSemana: Gasto[];
  presupuestoSemana: number;
  totalGastadoSemana: number;
  saldoRestante: number;
  porcentajeGastado: number;
  totalesPorCategoria: TotalCategoria[];
  avisoPendiente: 80 | 100 | null;
  privacidadAceptada: boolean;
  cargando: boolean;
  // 5.7 Operaciones del repositorio
  insertarGasto: (
    monto: number,
    categoriaId: Categoria['id'],
    nota?: string
  ) => Promise<{ id: string; nuevoAviso: 80 | 100 | null }>;
  eliminarGasto: (id: string) => Promise<void>;
  guardarPresupuesto: (monto: number) => Promise<void>;
  marcarAvisoVisto: () => Promise<void>;
  aceptarPrivacidad: () => Promise<void>;
  cargarDatosEjemplo: () => Promise<void>;
}

const UniMonedasContext = createContext<UniMonedasContextType | undefined>(undefined);

export function UniMonedasProvider({ children }: { children: React.ReactNode }) {
  const [semanaActual] = useState<string>(() => obtenerSemanaActualISO());
  const [todosGastos, setTodosGastos] = useState<Gasto[]>([]);
  const [presupuestos, setPresupuestos] = useState<Record<string, number>>({});
  const [avisosEnviados, setAvisosEnviados] = useState<AvisoEnviado[]>([]);
  const [avisoPendiente, setAvisoPendiente] = useState<80 | 100 | null>(null);
  const [privacidadAceptada, setPrivacidadAceptada] = useState<boolean>(true);
  const [cargando, setCargando] = useState<boolean>(true);

  useEffect(() => {
    async function cargarAlmacenamientoLocal() {
      try {
        const [rawGastos, rawPresupuestos, rawAvisos, rawPriv] = await Promise.all([
          AsyncStorage.getItem(KEYS.GASTOS),
          AsyncStorage.getItem(KEYS.PRESUPUESTOS),
          AsyncStorage.getItem(KEYS.AVISOS),
          AsyncStorage.getItem(KEYS.PRIVACIDAD),
        ]);

        if (rawGastos) setTodosGastos(JSON.parse(rawGastos));
        if (rawPresupuestos) setPresupuestos(JSON.parse(rawPresupuestos));
        if (rawAvisos) setAvisosEnviados(JSON.parse(rawAvisos));
        setPrivacidadAceptada(rawPriv === 'true');
      } catch (e) {
        console.warn('Error leyendo base local:', e);
      } finally {
        setCargando(false);
      }
    }
    cargarAlmacenamientoLocal();
  }, []);

  // listarGastosSemana(semanaInicio): del más nuevo al más antiguo, no eliminados
  const gastosSemana = todosGastos
    .filter((g) => g.semana_inicio === semanaActual && !g.eliminado)
    .sort((a, b) => new Date(b.fecha_gasto).getTime() - new Date(a.fecha_gasto).getTime());

  // obtenerPresupuesto(semanaInicio)
  const presupuestoSemana = presupuestos[semanaActual] ?? PRESUPUESTO_DEFAULT;

  // RF5: Saldo = presupuesto - suma de gastos de la semana
  const totalGastadoSemana = gastosSemana.reduce((acc, g) => acc + g.monto, 0);
  const saldoRestante = presupuestoSemana - totalGastadoSemana;
  const porcentajeGastado =
    presupuestoSemana > 0 ? Math.round((totalGastadoSemana / presupuestoSemana) * 100) : 0;

  // totalesPorCategoria(semanaInicio)
  const totalesPorCategoria: TotalCategoria[] = CATEGORIAS_FIJAS.map((cat) => {
    const total = gastosSemana
      .filter((g) => g.categoria_id === cat.id)
      .reduce((acc, g) => acc + g.monto, 0);
    const porcentaje = totalGastadoSemana > 0 ? Math.round((total / totalGastadoSemana) * 100) : 0;
    return { categoria: cat, total, porcentaje };
  });

  // avisoYaEnviado(semanaInicio, umbral)
  const avisoYaEnviado = useCallback(
    (listaAvisos: AvisoEnviado[], umbral: 80 | 100) => {
      return listaAvisos.some((a) => a.semana_inicio === semanaActual && a.umbral === umbral);
    },
    [semanaActual]
  );

  // insertarGasto(monto, categoriaId, nota?)
  const insertarGasto = useCallback(
    async (monto: number, categoriaId: Categoria['id'], nota?: string) => {
      const montoEntero = Math.round(monto);
      const ahora = new Date().toISOString();
      const nuevoGasto: Gasto = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        monto: montoEntero,
        categoria_id: categoriaId,
        nota: nota?.trim() || undefined,
        fecha_gasto: ahora,
        creado_en: ahora,
        semana_inicio: semanaActual,
        eliminado: false,
      };

      const nuevosGastos = [nuevoGasto, ...todosGastos];
      setTodosGastos(nuevosGastos);
      await AsyncStorage.setItem(KEYS.GASTOS, JSON.stringify(nuevosGastos));

      // RF7: Verificar si el gasto llega al 80% o al 100% del presupuesto (una sola vez por umbral y semana)
      const nuevoTotal = totalGastadoSemana + montoEntero;
      const nuevoPct = presupuestoSemana > 0 ? (nuevoTotal / presupuestoSemana) * 100 : 0;

      let umbralDetectado: 80 | 100 | null = null;
      if (nuevoPct >= 100 && !avisoYaEnviado(avisosEnviados, 100)) {
        umbralDetectado = 100;
      } else if (nuevoPct >= 80 && !avisoYaEnviado(avisosEnviados, 80)) {
        umbralDetectado = 80;
      }

      if (umbralDetectado) {
        const nuevoAviso: AvisoEnviado = {
          id: `${semanaActual}-${umbralDetectado}`,
          semana_inicio: semanaActual,
          umbral: umbralDetectado,
          enviado_en: ahora,
        };
        const nuevaListaAvisos = [...avisosEnviados, nuevoAviso];
        setAvisosEnviados(nuevaListaAvisos);
        setAvisoPendiente(umbralDetectado);
        await AsyncStorage.setItem(KEYS.AVISOS, JSON.stringify(nuevaListaAvisos));
      }

      return { id: nuevoGasto.id, nuevoAviso: umbralDetectado };
    },
    [todosGastos, semanaActual, totalGastadoSemana, presupuestoSemana, avisosEnviados, avisoYaEnviado]
  );

  // eliminarGasto(id) -> eliminación lógica (5.5)
  const eliminarGasto = useCallback(
    async (id: string) => {
      const actualizados = todosGastos.map((g) => (g.id === id ? { ...g, eliminado: true } : g));
      setTodosGastos(actualizados);
      await AsyncStorage.setItem(KEYS.GASTOS, JSON.stringify(actualizados));
    },
    [todosGastos]
  );

  // guardarPresupuesto(semanaInicio, monto)
  const guardarPresupuesto = useCallback(
    async (monto: number) => {
      const montoEntero = Math.max(1000, Math.round(monto));
      const actualizados = { ...presupuestos, [semanaActual]: montoEntero };
      setPresupuestos(actualizados);
      await AsyncStorage.setItem(KEYS.PRESUPUESTOS, JSON.stringify(actualizados));
    },
    [presupuestos, semanaActual]
  );

  const marcarAvisoVisto = useCallback(async () => {
    setAvisoPendiente(null);
  }, []);

  // Cumplimiento Ley 1581 de 2012 (5.2 y 5.10)
  const aceptarPrivacidad = useCallback(async () => {
    setPrivacidadAceptada(true);
    await AsyncStorage.setItem(KEYS.PRIVACIDAD, 'true');
  }, []);

  const cargarDatosEjemplo = useCallback(async () => {
    const ahora = Date.now();
    const ejemplos: Gasto[] = [
      {
        id: 'demo-1',
        monto: 12000,
        categoria_id: 'comida',
        nota: 'Almuerzo cafetería campus',
        fecha_gasto: new Date(ahora - 3600 * 1000 * 2).toISOString(),
        creado_en: new Date(ahora - 3600 * 1000 * 2).toISOString(),
        semana_inicio: semanaActual,
        eliminado: false,
      },
      {
        id: 'demo-2',
        monto: 3500,
        categoria_id: 'transporte',
        nota: 'Pasaje MIO',
        fecha_gasto: new Date(ahora - 3600 * 1000 * 5).toISOString(),
        creado_en: new Date(ahora - 3600 * 1000 * 5).toISOString(),
        semana_inicio: semanaActual,
        eliminado: false,
      },
      {
        id: 'demo-3',
        monto: 4000,
        categoria_id: 'academico',
        nota: 'Fotocopias e impresiones',
        fecha_gasto: new Date(ahora - 3600 * 1000 * 22).toISOString(),
        creado_en: new Date(ahora - 3600 * 1000 * 22).toISOString(),
        semana_inicio: semanaActual,
        eliminado: false,
      },
      {
        id: 'demo-4',
        monto: 6500,
        categoria_id: 'ocio',
        nota: 'Café con amigos',
        fecha_gasto: new Date(ahora - 3600 * 1000 * 28).toISOString(),
        creado_en: new Date(ahora - 3600 * 1000 * 28).toISOString(),
        semana_inicio: semanaActual,
        eliminado: false,
      },
    ];
    const nuevos = [...ejemplos, ...todosGastos.filter((g) => !g.id.startsWith('demo-'))];
    setTodosGastos(nuevos);
    await AsyncStorage.setItem(KEYS.GASTOS, JSON.stringify(nuevos));
  }, [semanaActual, todosGastos]);

  return (
    <UniMonedasContext.Provider
      value={{
        semanaActual,
        gastosSemana,
        presupuestoSemana,
        totalGastadoSemana,
        saldoRestante,
        porcentajeGastado,
        totalesPorCategoria,
        avisoPendiente,
        privacidadAceptada,
        cargando,
        insertarGasto,
        eliminarGasto,
        guardarPresupuesto,
        marcarAvisoVisto,
        aceptarPrivacidad,
        cargarDatosEjemplo,
      }}
    >
      {children}
    </UniMonedasContext.Provider>
  );
}

export function useUniMonedas() {
  const ctx = useContext(UniMonedasContext);
  if (!ctx) {
    throw new Error('useUniMonedas debe usarse dentro de UniMonedasProvider');
  }
  return ctx;
}
