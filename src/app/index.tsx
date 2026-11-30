import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BalanceHeader } from '../components/BalanceHeader';
import { CATEGORIAS_FIJAS, COLORS, Categoria, MONTOS_RAPIDOS, formatCOP } from '../constants/theme';
import { useUniMonedas } from '../context/UniMonedasContext';

// CU-01 · Registrar gasto sin internet en <= 3 toques
export default function RegistroScreen() {
  const { insertarGasto, gastosSemana, saldoRestante } = useUniMonedas();
  const [montoTexto, setMontoTexto] = useState<string>('');
  const [nota, setNota] = useState<string>('');
  const [mostrarNota, setMostrarNota] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmacion, setConfirmacion] = useState<string | null>(null);

  const montoNumerico = parseInt(montoTexto.replace(/\D/g, ''), 10) || 0;

  const seleccionarMontoRapido = (valor: number) => {
    setErrorMsg(null);
    setConfirmacion(null);
    setMontoTexto(String(valor));
  };

  // Flujo principal CU-01: al tocar el botón de la categoría valida monto > 0 y guarda inmediato
  const handleTocarCategoria = async (cat: Categoria) => {
    setErrorMsg(null);
    if (montoNumerico <= 0) {
      setErrorMsg('Ingresa o elige un monto mayor que $0 antes de tocar la categoría.');
      return;
    }

    await insertarGasto(montoNumerico, cat.id, nota);
    const nuevoSaldo = saldoRestante - montoNumerico;

    setConfirmacion(
      `Guardado: ${formatCOP(montoNumerico)} en ${cat.nombre} · Nuevo saldo: ${formatCOP(nuevoSaldo)}`
    );
    setMontoTexto('');
    setNota('');
    setMostrarNota(false);
  };

  const ultimosTres = gastosSemana.slice(0, 3);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <BalanceHeader />

        {/* Tarjeta principal de captura en <= 3 toques */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.stepTitle}>1. MONTO EN PESOS (COP)</Text>
            <View style={styles.touchBadge}>
              <Ionicons name="hand-left-outline" size={12} color={COLORS.greenBright} />
              <Text style={styles.touchBadgeText}>Registro ≤ 3 toques</Text>
            </View>
          </View>

          <View style={styles.inputWrap}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={styles.amountInput}
              value={montoNumerico > 0 ? montoNumerico.toLocaleString('es-CO') : ''}
              onChangeText={(txt) => {
                setErrorMsg(null);
                setConfirmacion(null);
                setMontoTexto(txt.replace(/\D/g, ''));
              }}
              placeholder="0"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="numeric"
              maxLength={10}
            />
            {montoNumerico > 0 && (
              <Pressable
                onPress={() => setMontoTexto('')}
                style={styles.clearBtn}
                accessibilityLabel="Limpiar monto"
              >
                <Ionicons name="close-circle" size={22} color={COLORS.textMuted} />
              </Pressable>
            )}
          </View>

          {/* Chips de montos rápidos del campus (1 toque) */}
          <View style={styles.chipsRow}>
            {MONTOS_RAPIDOS.map((val) => {
              const activo = montoNumerico === val;
              return (
                <Pressable
                  key={val}
                  onPress={() => seleccionarMontoRapido(val)}
                  style={[styles.chip, activo && styles.chipActive]}
                >
                  <Text style={[styles.chipText, activo && styles.chipTextActive]}>
                    {formatCOP(val)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Nota opcional colapsada para no añadir fricción */}
          {!mostrarNota ? (
            <Pressable onPress={() => setMostrarNota(true)} style={styles.addNoteToggle}>
              <Ionicons name="add-circle-outline" size={15} color={COLORS.textSecondary} />
              <Text style={styles.addNoteText}>Agregar nota opcional (ej. café, fotocopias)</Text>
            </Pressable>
          ) : (
            <TextInput
              style={styles.noteInput}
              value={nota}
              onChangeText={setNota}
              placeholder="Nota opcional (ej. Almuerzo cafetería)"
              placeholderTextColor={COLORS.textMuted}
              maxLength={60}
            />
          )}

          {/* Flujo alterno CU-01: monto vacío o cero */}
          {errorMsg && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={COLORS.danger} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* Confirmación instantánea CU-01 paso 6 */}
          {confirmacion && (
            <View style={styles.confirmBox}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.greenBright} />
              <Text style={styles.confirmText}>{confirmacion}</Text>
            </View>
          )}

          <Text style={[styles.stepTitle, { marginTop: 14, marginBottom: 10 }]}>
            2. TOCA LA CATEGORÍA PARA GUARDAR AL INSTANTE
          </Text>

          {/* RF2: 4 categorías fijas (comida, transporte, académico y ocio) */}
          <View style={styles.catGrid}>
            {CATEGORIAS_FIJAS.map((cat) => (
              <Pressable
                key={cat.id}
                onPress={() => handleTocarCategoria(cat)}
                style={({ pressed }) => [
                  styles.catBtn,
                  pressed && {
                    backgroundColor: COLORS.greenTint,
                    borderColor: COLORS.greenPrimary,
                    transform: [{ scale: 0.98 }],
                  },
                ]}
              >
                <View style={[styles.catIconCircle, { borderColor: cat.color }]}>
                  <Ionicons name={cat.icono} size={24} color={cat.color} />
                </View>
                <Text style={styles.catName}>{cat.nombre}</Text>
                <Text style={styles.catHint}>Tocar y guardar</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Vista rápida de los últimos gastos registrados */}
        {ultimosTres.length > 0 && (
          <View style={styles.recentCard}>
            <Text style={styles.recentTitle}>ÚLTIMOS REGISTROS EN EL TELÉFONO</Text>
            {ultimosTres.map((g) => {
              const cat =
                CATEGORIAS_FIJAS.find((c) => c.id === g.categoria_id) ?? CATEGORIAS_FIJAS[0];
              return (
                <View key={g.id} style={styles.recentRow}>
                  <View style={styles.recentLeft}>
                    <Ionicons name={cat.icono} size={18} color={cat.color} />
                    <View>
                      <Text style={styles.recentCat}>{cat.nombre}</Text>
                      {g.nota ? <Text style={styles.recentNote}>{g.nota}</Text> : null}
                    </View>
                  </View>
                  <Text style={styles.recentAmount}>-{formatCOP(g.monto)}</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  stepTitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  touchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.bgSurface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  touchBadgeText: {
    color: COLORS.greenBright,
    fontSize: 11,
    fontWeight: '700',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgInput,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 62,
  },
  currencySymbol: {
    color: COLORS.greenPrimary,
    fontSize: 28,
    fontWeight: '800',
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '800',
  },
  clearBtn: {
    padding: 4,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  chip: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  chipActive: {
    backgroundColor: COLORS.greenTint,
    borderColor: COLORS.greenPrimary,
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  chipTextActive: {
    color: COLORS.greenBright,
  },
  addNoteToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 4,
  },
  addNoteText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  noteInput: {
    marginTop: 12,
    backgroundColor: COLORS.bgInput,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  errorBox: {
    marginTop: 12,
    backgroundColor: COLORS.dangerTint,
    borderColor: COLORS.danger,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  confirmBox: {
    marginTop: 12,
    backgroundColor: COLORS.greenTint,
    borderColor: COLORS.greenPrimary,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confirmText: {
    color: COLORS.greenBright,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  catBtn: {
    width: '48.5%',
    backgroundColor: COLORS.bgSurface,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  catIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.bgPrimary,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  catName: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  catHint: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  recentCard: {
    marginTop: 14,
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recentTitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  recentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  recentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recentCat: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  recentNote: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  recentAmount: {
    color: COLORS.greenSoft,
    fontSize: 14,
    fontWeight: '800',
  },
});
