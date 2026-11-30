import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, formatCOP } from '../constants/theme';
import { useUniMonedas } from '../context/UniMonedasContext';

// RF5 + RF7: Tarjeta de saldo semanal y barra de progreso con alerta al 80% y 100%
export function BalanceHeader() {
  const {
    presupuestoSemana,
    totalGastadoSemana,
    saldoRestante,
    porcentajeGastado,
    avisoPendiente,
    marcarAvisoVisto,
    privacidadAceptada,
    aceptarPrivacidad,
  } = useUniMonedas();

  const colorEstado =
    porcentajeGastado >= 100
      ? COLORS.danger
      : porcentajeGastado >= 80
        ? COLORS.warning
        : COLORS.greenPrimary;

  return (
    <>
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.label}>SALDO DISPONIBLE ESTA SEMANA</Text>
            <Text
              style={[
                styles.balanceAmount,
                saldoRestante < 0 && { color: COLORS.danger },
              ]}
            >
              {formatCOP(saldoRestante)}
            </Text>
          </View>
          <View style={styles.offlineBadge}>
            <Ionicons name="cloud-offline-outline" size={14} color={COLORS.greenBright} />
            <Text style={styles.offlineText}>100% Offline</Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(100, Math.max(0, porcentajeGastado))}%`,
                backgroundColor: colorEstado,
              },
            ]}
          />
        </View>

        <View style={styles.statsRow}>
          <Text style={styles.statText}>
            Gastado: <Text style={styles.statStrong}>{formatCOP(totalGastadoSemana)}</Text>
          </Text>
          <Text style={[styles.statPct, { color: colorEstado }]}>{porcentajeGastado}%</Text>
          <Text style={styles.statText}>
            Meta: <Text style={styles.statStrong}>{formatCOP(presupuestoSemana)}</Text>
          </Text>
        </View>

        {porcentajeGastado >= 80 && (
          <View
            style={[
              styles.inlineAlert,
              {
                backgroundColor:
                  porcentajeGastado >= 100 ? COLORS.dangerTint : COLORS.warningTint,
                borderColor: colorEstado,
              },
            ]}
          >
            <Ionicons
              name={porcentajeGastado >= 100 ? 'alert-circle' : 'warning'}
              size={16}
              color={colorEstado}
            />
            <Text style={[styles.inlineAlertText, { color: colorEstado }]}>
              {porcentajeGastado >= 100
                ? 'Superaste el 100% de tu presupuesto semanal.'
                : 'Atención: Ya alcanzaste el 80% de tu presupuesto semanal.'}
            </Text>
          </View>
        )}
      </View>

      {/* RF7 · Modal de aviso único cuando cruza el 80% o 100% por primera vez en la semana */}
      <Modal visible={avisoPendiente !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View
              style={[
                styles.modalIconWrap,
                {
                  backgroundColor:
                    avisoPendiente === 100 ? COLORS.dangerTint : COLORS.warningTint,
                },
              ]}
            >
              <Ionicons
                name={avisoPendiente === 100 ? 'notifications' : 'warning-outline'}
                size={32}
                color={avisoPendiente === 100 ? COLORS.danger : COLORS.warning}
              />
            </View>
            <Text style={styles.modalTitle}>
              {avisoPendiente === 100
                ? '¡Llegaste al 100% del presupuesto!'
                : 'Aviso de presupuesto (80%)'}
            </Text>
            <Text style={styles.modalDesc}>
              {avisoPendiente === 100
                ? `Has gastado ${formatCOP(totalGastadoSemana)} de tu límite semanal de ${formatCOP(presupuestoSemana)}. Intenta evitar gastos no planificados.`
                : `Llevas ${formatCOP(totalGastadoSemana)} (${porcentajeGastado}%) de tu presupuesto semanal. Te quedan ${formatCOP(saldoRestante)} para el resto de la semana.`}
            </Text>
            <Pressable style={styles.modalBtn} onPress={marcarAvisoVisto}>
              <Text style={styles.modalBtnText}>Entendido</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* 5.2 y 5.10 Cumplimiento Ley 1581 de 2012: aviso de privacidad visible en el primer uso */}
      <Modal visible={!privacidadAceptada} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWrap}>
              <Ionicons name="shield-checkmark-outline" size={32} color={COLORS.greenBright} />
            </View>
            <Text style={styles.modalTitle}>Privacidad · Ley 1581 de 2012</Text>
            <Text style={styles.modalDesc}>
              UniMonedas funciona 100% sin internet y sin cuentas. Tus gastos y presupuesto se
              guardan únicamente en la memoria local de tu teléfono y nunca se envían a servidores
              externos.
            </Text>
            <Pressable style={styles.modalBtn} onPress={aceptarPrivacidad}>
              <Text style={styles.modalBtnText}>Aceptar y comenzar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  balanceAmount: {
    color: COLORS.greenBright,
    fontSize: 30,
    fontWeight: '800',
    marginTop: 2,
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.greenTint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.greenDark,
    gap: 5,
  },
  offlineText: {
    color: COLORS.greenBright,
    fontSize: 11,
    fontWeight: '700',
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.bgSurface,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  statStrong: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  statPct: {
    fontSize: 12,
    fontWeight: '800',
  },
  inlineAlert: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inlineAlertText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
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
    maxWidth: 380,
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalDesc: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalBtn: {
    width: '100%',
    backgroundColor: COLORS.greenPrimary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalBtnText: {
    color: '#08100C',
    fontWeight: '800',
    fontSize: 15,
  },
});
