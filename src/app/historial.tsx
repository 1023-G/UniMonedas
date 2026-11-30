import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { BalanceHeader } from '../components/BalanceHeader';
import { CATEGORIAS_FIJAS, COLORS, formatCOP } from '../constants/theme';
import { Gasto, useUniMonedas } from '../context/UniMonedasContext';

// CU-02 y CU-03 / RF4 · Historial y eliminación lógica con confirmación
export default function HistorialScreen() {
  const { gastosSemana, eliminarGasto } = useUniMonedas();
  const [gastoAEliminar, setGastoAEliminar] = useState<Gasto | null>(null);

  const formatearFechaHora = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString('es-CO', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const confirmarEliminacion = async () => {
    if (!gastoAEliminar) return;
    await eliminarGasto(gastoAEliminar.id);
    setGastoAEliminar(null);
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={gastosSemana}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <BalanceHeader />
            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>GASTOS DE LA SEMANA ({gastosSemana.length})</Text>
              <Text style={styles.listSub}>Del más nuevo al más antiguo</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Ionicons name="receipt-outline" size={38} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Sin gastos registrados</Text>
            <Text style={styles.emptySubtitle}>
              Los gastos que anotes aparecerán aquí al instante y sin conexión a internet.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const cat =
            CATEGORIAS_FIJAS.find((c) => c.id === item.categoria_id) ?? CATEGORIAS_FIJAS[0];
          return (
            <View style={styles.itemCard}>
              <View style={[styles.iconBox, { borderColor: cat.color }]}>
                <Ionicons name={cat.icono} size={20} color={cat.color} />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemCat}>{cat.nombre}</Text>
                {item.nota ? <Text style={styles.itemNote}>{item.nota}</Text> : null}
                <Text style={styles.itemDate}>{formatearFechaHora(item.fecha_gasto)}</Text>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.itemAmount}>-{formatCOP(item.monto)}</Text>
                <Pressable
                  onPress={() => setGastoAEliminar(item)}
                  style={styles.deleteBtn}
                  accessibilityLabel="Eliminar gasto"
                >
                  <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                  <Text style={styles.deleteBtnText}>Eliminar</Text>
                </Pressable>
              </View>
            </View>
          );
        }}
      />

      {/* Modal de confirmación para eliminar gasto (RF4: eliminación con confirmación) */}
      <Modal visible={gastoAEliminar !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWrap}>
              <Ionicons name="trash-outline" size={28} color={COLORS.danger} />
            </View>
            <Text style={styles.modalTitle}>¿Eliminar este gasto?</Text>
            {gastoAEliminar && (
              <Text style={styles.modalDesc}>
                Se descontará{' '}
                <Text style={{ color: COLORS.textPrimary, fontWeight: '800' }}>
                  {formatCOP(gastoAEliminar.monto)}
                </Text>{' '}
                del gasto semanal y tu saldo disponible se actualizará de inmediato.
              </Text>
            )}
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setGastoAEliminar(null)}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </Pressable>
              <Pressable style={styles.confirmDeleteBtn} onPress={confirmarEliminacion}>
                <Text style={styles.confirmDeleteText}>Sí, eliminar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 4,
  },
  listTitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  listSub: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  itemCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemCat: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  itemNote: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  itemDate: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 3,
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  itemAmount: {
    color: COLORS.greenSoft,
    fontSize: 15,
    fontWeight: '800',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.dangerTint,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  deleteBtnText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  emptySubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.dangerTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 8,
  },
  modalDesc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 18,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: COLORS.bgSurface,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelBtnText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  confirmDeleteBtn: {
    flex: 1,
    backgroundColor: COLORS.danger,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmDeleteText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
});
