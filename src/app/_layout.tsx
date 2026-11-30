import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { COLORS } from '../constants/theme';
import { UniMonedasProvider } from '../context/UniMonedasContext';

export default function RootLayout() {
  return (
    <UniMonedasProvider>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.bgPrimary,
            borderBottomColor: COLORS.border,
            borderBottomWidth: 1,
          },
          headerTitleStyle: {
            color: COLORS.textPrimary,
            fontWeight: '800',
            fontSize: 18,
          },
          headerTintColor: COLORS.greenBright,
          tabBarStyle: {
            backgroundColor: COLORS.bgCard,
            borderTopColor: COLORS.border,
            borderTopWidth: 1,
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarActiveTintColor: COLORS.greenBright,
          tabBarInactiveTintColor: COLORS.textMuted,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Registrar',
            headerTitle: 'UniMonedas · Registro Rápido',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="flash-outline" size={size} color={String(color)} />
            ),
          }}
        />
        <Tabs.Screen
          name="panel"
          options={{
            title: 'Panel',
            headerTitle: 'Panel Semanal por Categoría',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="pie-chart-outline" size={size} color={String(color)} />
            ),
          }}
        />
        <Tabs.Screen
          name="historial"
          options={{
            title: 'Historial',
            headerTitle: 'Historial de Gastos',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="receipt-outline" size={size} color={String(color)} />
            ),
          }}
        />
        <Tabs.Screen
          name="presupuesto"
          options={{
            title: 'Presupuesto',
            headerTitle: 'Presupuesto y Alertas',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="wallet-outline" size={size} color={String(color)} />
            ),
          }}
        />
      </Tabs>
    </UniMonedasProvider>
  );
}
