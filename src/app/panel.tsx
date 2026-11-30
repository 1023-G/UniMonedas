import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BalanceHeader } from '../components/BalanceHeader';
import { COLORS, formatCOP } from '../constants/theme';
import { useUniMonedas } from '../context/UniMonedasContext';

// CU-05 / RF6 · Panel por categoría (Gráfico de distribución semanal de las 4 categorías)
export default function PanelScreen() {
  const {
    semanaActual,
    totalesPorCategoria,
    totalGastadoSemana,
    gastosSemana,
    cargarDatosEjemplo,
  } = useUniMonedas();

  const maxCategoria = Math.max(...totalesPorCategoria.map((t) => t.total), 1);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <BalanceHeader />

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>DISTRIBUCIÓN POR CATEGORÍA</Text>
            <Text style={styles.subtitle}>Semana iniciada el {semanaActual}</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{gastosSemana.length} registros</Text>
          </View>
        </View>

        {/* Barra apilada visual de proporción semanal */}
        <View style={styles.stackedBar}>
          {totalGastadoSemana > 0 ? (
            totalesPorCategoria.map((item) =>
              item.total > 0 ? (
                <View
                  key={item.categoria.id}
                  style={{
                    flex: item.total,
                    backgroundColor: item.categoria.color,
                    height: '100%',
                  }}
                />
              ) : null
            )
          ) : (
            <View style={styles.emptyBarFill} />
          )}
        </View>

        {/* Gráfico de barras horizontales para las 4 categorías fijas (RF6) */}
        <View style={styles.barsList}>
          {totalesPorCategoria.map(({ categoria, total, porcentaje }) => {
            const anchoRelativo = totalGastadoSemana > 0 ? Math.round((total / maxCategoria) * 100) : 0;
            return (
              <View key={categoria.id} style={styles.catItem}>
                <View style={styles.catTopRow}>
                  <View style={styles.catLabelGroup}>
                    <View style={[styles.dot, { backgroundColor: categoria.color }]} />
                    <Ionicons name={categoria.icono} size={18} color={categoria.color} />
                    <Text style={styles.catName}>{categoria.nombre}</Text>
                  </View>
                  <View style={styles.catRightGroup}>
                    <Text style={styles.catAmount}>{formatCOP(total)}</Text>
                    <Text style={[styles.catPct, { color: categoria.color }]}>
                      {porcentaje}%
                    </Text>
                  </View>
                </View>

                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${anchoRelativo}%`,
                        backgroundColor: categoria.color,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {totalGastadoSemana === 0 && (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Aún no hay gastos registrados esta semana. Puedes registrar uno en 3 toques o cargar
              datos de demostración del campus.
            </Text>
            <Pressable style={styles.demoBtn} onPress={cargarDatosEjemplo}>
              <Ionicons name="sparkles-outline" size={16} color="#08100C" />
              <Text style={styles.demoBtnText}>Cargar 4 gastos de prueba</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* RF8 / 3.7 Vitrina de cupón aliado en el resumen semanal */}
      <View style={styles.allyCard}>
        <View style={styles.allyHeader}>
          <Ionicons name="pricetag-outline" size={18} color={COLORS.greenBright} />
          <Text style={styles.allyTag}>CUPÓN COMERCIO ALIADO DEL CAMPUS</Text>
        </View>
        <Text style={styles.allyTitle}>Cafetería Central & Fotocopias Bloque B</Text>
        <Text style={styles.allyDesc}>
          Muestra tu resumen semanal de UniMonedas y recibe 10% de descuento en combo almuerzo o
          impresiones láser.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  countBadge: {
    backgroundColor: COLORS.bgSurface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countText: {
    color: COLORS.greenBright,
    fontSize: 12,
    fontWeight: '700',
  },
  stackedBar: {
    height: 14,
    borderRadius: 8,
    backgroundColor: COLORS.bgSurface,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 18,
    gap: 2,
  },
  emptyBarFill: {
    flex: 1,
    backgroundColor: COLORS.bgSurface,
  },
  barsList: {
    gap: 16,
  },
  catItem: {
    gap: 7,
  },
  catTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  catName: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  catRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  catAmount: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  catPct: {
    fontSize: 12,
    fontWeight: '800',
    minWidth: 36,
    textAlign: 'right',
  },
  barTrack: {
    height: 9,
    backgroundColor: COLORS.bgSurface,
    borderRadius: 5,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
  },
  emptyBox: {
    marginTop: 18,
    padding: 14,
    backgroundColor: COLORS.bgSurface,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.greenPrimary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  demoBtnText: {
    color: '#08100C',
    fontWeight: '800',
    fontSize: 13,
  },
  allyCard: {
    marginTop: 14,
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.greenDark,
  },
  allyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  allyTag: {
    color: COLORS.greenBright,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  allyTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  allyDesc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
});
