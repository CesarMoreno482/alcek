import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { formatMoney, formatDate } from '../utils/storage';

const BLUE    = '#2E75B6';
const BLUE_DK = '#1F4E79';
const WHITE   = '#ffffff';
const BG      = '#f1f5f9';
const GRAY    = '#64748b';
const GREEN   = '#16a34a';
const RED     = '#dc2626';
const AMBER   = '#d97706';

const ICON_MAP = {
  'shopping-cart': 'cart',
  'car': 'car',
  'home': 'home',
  'heart': 'heart',
  'book': 'book',
  'music': 'musical-notes',
  'tag': 'pricetag',
  'zap': 'flash',
  'briefcase': 'briefcase',
  'laptop': 'laptop',
  'trending-up': 'trending-up',
  'plus-circle': 'add-circle',
  'more-horizontal': 'ellipsis-horizontal',
};

export default function DashboardScreen({ navigation }) {
  const { user, ingresos, gastos, balance, monthTx, logout, removeTransaction } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const confirmDelete = (id) => {
    Alert.alert('Eliminar', '¿Eliminar esta transacción?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => removeTransaction(id) },
    ]);
  };

  const recent = monthTx.slice(0, 6);
  const pctGasto = ingresos > 0 ? Math.min(gastos / ingresos, 1) : 0;
  const balanceColor = balance >= 0 ? GREEN : RED;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BLUE} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola, {user?.nombre?.split(' ')[0]} 👋</Text>
          <Text style={styles.subGreeting}>Resumen de este mes</Text>
        </View>
        <TouchableOpacity onPress={() => Alert.alert('Cerrar sesión', '¿Salir de la cuenta?', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Salir', style: 'destructive', onPress: logout },
        ])}>
          <Ionicons name="log-out-outline" size={26} color={WHITE} />
        </TouchableOpacity>
      </View>

      {/* Balance card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Balance del mes</Text>
        <Text style={[styles.balanceAmount, { color: balance >= 0 ? '#4ade80' : '#f87171' }]}>
          {formatMoney(balance)}
        </Text>
        <View style={styles.balanceRow}>
          <View style={styles.balanceItem}>
            <Ionicons name="arrow-up-circle" size={18} color="#4ade80" />
            <View style={{ marginLeft: 6 }}>
              <Text style={styles.balanceItemLabel}>Ingresos</Text>
              <Text style={styles.balanceItemVal}>{formatMoney(ingresos)}</Text>
            </View>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceItem}>
            <Ionicons name="arrow-down-circle" size={18} color="#f87171" />
            <View style={{ marginLeft: 6 }}>
              <Text style={styles.balanceItemLabel}>Gastos</Text>
              <Text style={styles.balanceItemVal}>{formatMoney(gastos)}</Text>
            </View>
          </View>
        </View>
        {/* Progress bar */}
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, {
            width: `${pctGasto * 100}%`,
            backgroundColor: pctGasto > 0.9 ? '#f87171' : pctGasto > 0.7 ? '#fbbf24' : '#4ade80',
          }]} />
        </View>
        <Text style={styles.progressLabel}>
          {(pctGasto * 100).toFixed(0)}% de ingresos gastado
        </Text>
      </View>

      {/* Quick actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acciones rápidas</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#dcfce7' }]}
            onPress={() => navigation.navigate('AddTransaction', { tipoDefault: 'ingreso' })}
          >
            <Ionicons name="add-circle" size={28} color={GREEN} />
            <Text style={[styles.actionLabel, { color: GREEN }]}>Ingreso</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#fee2e2' }]}
            onPress={() => navigation.navigate('AddTransaction', { tipoDefault: 'gasto' })}
          >
            <Ionicons name="remove-circle" size={28} color={RED} />
            <Text style={[styles.actionLabel, { color: RED }]}>Gasto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#ede9fe' }]}
            onPress={() => navigation.navigate('Reportes')}
          >
            <Ionicons name="bar-chart" size={28} color="#7c3aed" />
            <Text style={[styles.actionLabel, { color: '#7c3aed' }]}>Reportes</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent transactions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Últimas transacciones</Text>
          {monthTx.length > 6 && (
            <TouchableOpacity onPress={() => navigation.navigate('AddTransaction')}>
              <Text style={styles.seeAll}>Ver todo</Text>
            </TouchableOpacity>
          )}
        </View>

        {recent.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="receipt-outline" size={40} color={GRAY} />
            <Text style={styles.emptyText}>No hay transacciones este mes</Text>
            <Text style={styles.emptySubText}>Toca "Ingreso" o "Gasto" para agregar una</Text>
          </View>
        ) : (
          recent.map(tx => (
            <TouchableOpacity
              key={tx.id}
              style={styles.txItem}
              onLongPress={() => confirmDelete(tx.id)}
            >
              <View style={[styles.txIcon, { backgroundColor: tx.categoriaColor + '22' }]}>
                <Ionicons
                  name={(ICON_MAP[tx.categoriaIcono] || 'cash') + '-outline'}
                  size={20}
                  color={tx.categoriaColor || BLUE}
                />
              </View>
              <View style={styles.txInfo}>
                <Text style={styles.txName} numberOfLines={1}>{tx.descripcion}</Text>
                <Text style={styles.txSub}>{tx.categoriaNombre} · {formatDate(tx.fecha)}</Text>
              </View>
              <Text style={[styles.txAmount, { color: tx.tipo === 'ingreso' ? GREEN : RED }]}>
                {tx.tipo === 'ingreso' ? '+' : '-'}{formatMoney(tx.monto)}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: BG },
  header:          { backgroundColor: BLUE_DK, padding: 24, paddingTop: 56, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting:        { fontSize: 22, fontWeight: '700', color: WHITE },
  subGreeting:     { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  balanceCard:     { margin: 16, backgroundColor: BLUE_DK, borderRadius: 20, padding: 20, shadowColor: BLUE_DK, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  balanceLabel:    { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  balanceAmount:   { fontSize: 34, fontWeight: '800', marginBottom: 20 },
  balanceRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  balanceItem:     { flex: 1, flexDirection: 'row', alignItems: 'center' },
  balanceDivider:  { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 16 },
  balanceItemLabel:{ fontSize: 11, color: 'rgba(255,255,255,0.6)' },
  balanceItemVal:  { fontSize: 14, fontWeight: '600', color: WHITE },
  progressBg:      { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden' },
  progressFill:    { height: 6, borderRadius: 3 },
  progressLabel:   { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 6, textAlign: 'right' },
  section:         { marginHorizontal: 16, marginBottom: 16 },
  sectionHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle:    { fontSize: 16, fontWeight: '700', color: BLUE_DK, marginBottom: 12 },
  seeAll:          { fontSize: 13, color: BLUE },
  actionsRow:      { flexDirection: 'row', gap: 12 },
  actionBtn:       { flex: 1, borderRadius: 14, padding: 16, alignItems: 'center', gap: 8 },
  actionLabel:     { fontSize: 13, fontWeight: '600' },
  emptyBox:        { alignItems: 'center', paddingVertical: 40, backgroundColor: WHITE, borderRadius: 16 },
  emptyText:       { fontSize: 15, fontWeight: '600', color: BLUE_DK, marginTop: 12 },
  emptySubText:    { fontSize: 13, color: GRAY, marginTop: 4 },
  txItem:          { flexDirection: 'row', alignItems: 'center', backgroundColor: WHITE, borderRadius: 14, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  txIcon:          { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  txInfo:          { flex: 1 },
  txName:          { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  txSub:           { fontSize: 12, color: GRAY, marginTop: 2 },
  txAmount:        { fontSize: 15, fontWeight: '700' },
});
