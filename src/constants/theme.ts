export const COLORS = {
  // Fondos en modo oscuro y grises pizarra/carbón
  bgPrimary: '#0E1210',
  bgCard: '#171D1A',
  bgSurface: '#212A25',
  bgInput: '#121815',
  border: '#2B3731',
  borderActive: '#10B981',

  // Textos en blanco y grises suaves
  textPrimary: '#F1F5F3',
  textSecondary: '#9CAEA5',
  textMuted: '#64766D',

  // Acentos verdes (esmeralda, menta, salvia, bosque)
  greenPrimary: '#10B981',
  greenBright: '#34D399',
  greenSoft: '#6EE7B7',
  greenDark: '#064E3B',
  greenTint: 'rgba(16, 185, 129, 0.14)',

  // Estados de presupuesto (RF7: 80% y 100%)
  warning: '#F59E0B',
  warningTint: 'rgba(245, 158, 11, 0.15)',
  danger: '#EF4444',
  dangerTint: 'rgba(239, 68, 68, 0.15)',
};

export interface Categoria {
  id: 'comida' | 'transporte' | 'academico' | 'ocio';
  nombre: string;
  icono: 'fast-food-outline' | 'bus-outline' | 'book-outline' | 'game-controller-outline';
  color: string;
  orden: number;
}

// RF2: 4 categorías fijas del estudiante (comida, transporte, académico y ocio)
export const CATEGORIAS_FIJAS: Categoria[] = [
  {
    id: 'comida',
    nombre: 'Comida',
    icono: 'fast-food-outline',
    color: '#10B981', // Verde esmeralda
    orden: 1,
  },
  {
    id: 'transporte',
    nombre: 'Transporte',
    icono: 'bus-outline',
    color: '#34D399', // Verde menta
    orden: 2,
  },
  {
    id: 'academico',
    nombre: 'Académico',
    icono: 'book-outline',
    color: '#6EE7B7', // Verde claro salvia
    orden: 3,
  },
  {
    id: 'ocio',
    nombre: 'Ocio',
    icono: 'game-controller-outline',
    color: '#A7F3D0', // Verde pastel grisáceo
    orden: 4,
  },
];

// Montos frecuentes del campus para registro en <= 3 toques
export const MONTOS_RAPIDOS = [2000, 3500, 5000, 8000, 12000, 15000];

export function formatCOP(valor: number): string {
  const signo = valor < 0 ? '-' : '';
  const abs = Math.abs(Math.round(valor));
  return `${signo}$${abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}
