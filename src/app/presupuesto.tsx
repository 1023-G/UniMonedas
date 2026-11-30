import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BalanceHeader } from '../components/BalanceHeader';
import { COLORS, formatCOP } from '../constants/theme';
import { useUniMonedas } from '../context/UniMonedasContext';

const PRESUPUESTOS_SUGERIDOS = [50000, 80000, 100000, 150000, 200000];

// CU-04, CU-06 y CU-07 / RF5, RF7, RF8 · Definir presupuesto semanal, avisos (80%/100%) y recordatorios
export default function PresupuestoScreen() {
  const {
    presupuestoSemana,
    guardarPresupuesto,
    totalGastadoSemana,
    saldoRestante,
    porcentajeGastado,
    gastosSemana,
  } = useUniMonedas();

  const [inputMonto, setInputMonto] = useState<string | null>(null);
  const [guardadoOk, setGuardadoOk] = useState<boolean>(false);
  const [recordatorioAlmuerzo, setRecordatorioAlmuerzo] = useState<boolean>(true);
  const [resumenSemanal, setResumenSemanal] = useState<boolean>(true);

  const textoActual = inputMonto !== null ? inputMonto : String(presupuestoSemana);
  const montoNumerico = parseInt(textoActual.replace(/\D/g, ''), 10) || 0;

  const handleGuardar = async (valor?: number) => {
    const finalMonto = valor ?? montoNumerico;
    if (finalMonto <= 0) return;
    await guardarPresupuesto(finalMonto);
    setInputMonto(null);
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2500);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <BalanceHeader />

      {/* CU-04 / RF5: Definir presupuesto de la semana */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>LÍMITE DE PRESUPUESTO SEMANAL</Text>
        <Text style={styles.sectionDesc}>
          Define cuánto dinero tienes disponible para la semana (mesada o trabajo). El saldo se
          calcula automáticamente: Presupuesto − Gastos de la semana.
        </Text>

        <View style={styles.inputRow}>
          <Text style={styles.currency}>$</Text>
          <TextInput
            style={styles.input}
            value={montoNumerico > 0 ? montoNumerico.toLocaleString('es-CO') : ''}
            onChangeText={(txt) => setInputMonto(txt.replace(/\D/g, ''))}
            keyboardType="numeric"
            placeholder="100.000"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        <View style={styles.presetsRow}>
          {PRESUPUESTOS_SUGERIDOS.map((val) => {
            const activo = presupuestoSemana === val;
            return (
              <Pressable
                key={val}
                onPress={() => handleGuardar(val)}
                style={[styles.presetChip, activo && styles.presetChipActive]}
              >
                <Text style={[styles.presetText, activo && styles.presetTextActive]}>
                  {formatCOP(val)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.saveBtn} onPress={() => handleGuardar()}>
          <Ionicons name="checkmark-circle-outline" size={18} color="#08100C" />
          <Text style={styles.saveBtnText}>Actualizar presupuesto semanal</Text>
        </Pressable>

        {guardadoOk && (
          <Text style={styles.savedFeedback}>
            ✓ Presupuesto actualizado a {formatCOP(presupuestoSemana)}
          </Text>
        )}
      </View>

      {/* RF7 y RF8: Avisos de presupuesto (80% y 100%) y recordatorio del almuerzo */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>ALERTAS Y RECORDATORIOS (RF7 · RF8)</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingName}>Avisos al 80% y 100% del presupuesto</Text>
            <Text style={styles.settingSub}>
              Umbral 80%: {formatCOP(presupuestoSemana * 0.8)} · Umbral 100%:{' '}
              {formatCOP(presupuestoSemana)}
            </Text>
          </View>
          <View style={styles.activePill}>
            <Text style={styles.activePillText}>Activo</Text>
          </View>
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingName}>Recordatorio hora del almuerzo (12:30 PM)</Text>
            <Text style={styles.settingSub}>
              Para anotar el gasto en el momento de la compra en el campus
            </Text>
          </View>
          <Switch
            value={recordatorioAlmuerzo}
            onValueChange={setRecordatorioAlmuerzo}
            trackColor={{ false: COLORS.bgSurface, true: COLORS.greenDark }}
            thumbColor={recordatorioAlmuerzo ? COLORS.greenBright : COLORS.textMuted}
          />
        </View>

        <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingName}>Resumen semanal automático (Domingos)</Text>
            <Text style={styles.settingSub}>
              Balance final de las 4 categorías para sostener la retención ≥ 60%
            </Text>
          </View>
          <Switch
            value={resumenSemanal}
            onValueChange={setResumenSemanal}
            trackColor={{ false: COLORS.bgSurface, true: COLORS.greenDark }}
            thumbColor={resumenSemanal ? COLORS.greenBright : COLORS.textMuted}
          />
        </View>
      </View>

      {/* Resumen semanal en vivo (CU-07) */}
      <View style={styles.card}>
        <View style={styles.summaryHeader}>
          <Ionicons name="document-text-outline" size={18} color={COLORS.greenBright} />
          <Text style={styles.sectionTitle}>VISTA PREVIA DEL RESUMEN SEMANAL</Text>
        </View>
        <Text style={styles.summaryBody}>
          • Gastos anotados esta semana: <Text style={styles.bold}>{gastosSemana.length}</Text>{'\n'}
          • Total gastado: <Text style={styles.bold}>{formatCOP(totalGastadoSemana)}</Text> ({porcentajeGastado}% del límite){'\n'}
          • Saldo disponible: <Text style={styles.bold}>{formatCOP(saldoRestante)}</Text>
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
    gap: 14,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  sectionDesc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgInput,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 56,
  },
  currency: {
    color: COLORS.greenPrimary,
    fontSize: 24,
    fontWeight: '800',
    marginRight: 6,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: '800',
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    marginBottom: 14,
  },
  presetChip: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  presetChipActive: {
    backgroundColor: COLORS.greenTint,
    borderColor: COLORS.greenPrimary,
  },
  presetText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  presetTextActive: {
    color: COLORS.greenBright,
  },
  saveBtn: {
    backgroundColor: COLORS.greenPrimary,
    borderRadius: 12,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveBtnText: {
    color: '#08100C',
    fontSize: 14,
    fontWeight: '800',
  },
  savedFeedback: {
    color: COLORS.greenBright,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 10,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingName: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  settingSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  activePill: {
    backgroundColor: COLORS.greenTint,
    borderWidth: 1,
    borderColor: COLORS.greenPrimary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activePillText: {
    color: COLORS.greenBright,
    fontSize: 11,
    fontWeight: '800',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  summaryBody: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 22,
  },
  bold: {
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
});
