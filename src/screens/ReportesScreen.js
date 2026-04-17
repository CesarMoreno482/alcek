import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { useApp } from '../context/AppContext';
import { formatMoney, filterByMonth, calcBalance, DEFAULT_CATEGORIES } from '../utils/storage';

const BLUE    = '#2E75B6';
const BLUE_DK = '#1F4E79';
const WHITE   = '#ffffff';
const BG      = '#f1f5f9';
const GRAY    = '#64748b';
const GREEN   = '#16a34a';
const RED     = '#dc2626';
const { width } = Dimensions.get('window');

const MONTHS = [
  { key: '01', label: 'Ene' }, { key: '02', label: 'Feb' },
  { key: '03', label: 'Mar' }, { key: '04', label: 'Abr' },
  { key: '05', label: 'May' }, { key: '06', label: 'Jun' },
  { key: '07', label: 'Jul' }, { key: '08', label: 'Ago' },
  { key: '09', label: 'Sep' }, { key: '10', label: 'Oct' },
  { key: '11', label: 'Nov' }, { key: '12', label: 'Dic' },
];

export default function ReportesScreen({ navigation }) {
  const { transactions } = useApp();
  const now    = new Date();
  const year   = now.getFullYear();
  const [selectedMonth, setSelectedMonth] = useState(
    String(now.getMonth() + 1).padStart(2, '0')
  );

  const monthStr = `${year}-${selectedMonth}`;
  const monthTx  = useMemo(() => filterByMonth(transactions, monthStr), [transactions, monthStr]);
  const { ingresos, gastos, balance } = useMemo(() => calcBalance(monthTx), [monthTx]);

  // ── Bar chart: últimos 6 meses ────────────────────────────────────────────
  const barData = useMemo(() => {
    const months6 = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(year, now.getMonth() - i, 1);
      const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const tx = filterByMonth(transactions, m);
      const { ingresos: ing, gastos: gas } = calcBalance(tx);
      months6.push({
        label: MONTHS[d.getMonth()].label,
        ing, gas,
      });
    }
    return months6;
  }, [transactions]);

  const chartLabels = barData.map(m => m.label);
  const ingData     = barData.map(m => m.ing || 0);
  const gasData     = barData.map(m => m.gas || 0);

  // ── Pie chart: gastos por categoría ──────────────────────────────────────
  const pieData = useMemo(() => {
    const byCat = {};
    monthTx.filter(t => t.tipo === 'gasto').forEach(t => {
      if (!byCat[t.categoriaId]) {
        byCat[t.categoriaId] = { name: t.categoriaNombre, color: t.categoriaColor, total: 0 };
      }
      byCat[t.categoriaId].total += t.monto;
    });
    return Object.values(byCat)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
      .map(c => ({
        name: c.name.length > 12 ? c.name.slice(0, 10) + '…' : c.name,
        population: c.total,
        color: c.color,
        legendFontColor: GRAY,
        legendFontSize: 12,
      }));
  }, [monthTx]);

  const chartCfg = {
    backgroundColor: WHITE,
    backgroundGradientFrom: WHITE,
    backgroundGradientTo: WHITE,
    color: (opacity = 1) => `rgba(46,117,182,${opacity})`,
    labelColor: () => GRAY,
    strokeWidth: 2,
    barPercentage: 0.6,
    propsForLabels: { fontSize: 11 },
    decimalPlaces: 0,
  };

  const selectedLabel = MONTHS[parseInt(selectedMonth, 10) - 1]?.label;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reportes</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.body}>
        {/* Month selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.monthScroll}>
          {MONTHS.map(m => (
            <TouchableOpacity
              key={m.key}
              style={[styles.monthPill, selectedMonth === m.key && styles.monthPillActive]}
              onPress={() => setSelectedMonth(m.key)}
            >
              <Text style={[styles.monthPillText, selectedMonth === m.key && styles.monthPillTextActive]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Summary cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { borderLeftColor: GREEN }]}>
            <Text style={styles.summaryLabel}>Ingresos</Text>
            <Text style={[styles.summaryValue, { color: GREEN }]}>{formatMoney(ingresos)}</Text>
          </View>
          <View style={[styles.summaryCard, { borderLeftColor: RED }]}>
            <Text style={styles.summaryLabel}>Gastos</Text>
            <Text style={[styles.summaryValue, { color: RED }]}>{formatMoney(gastos)}</Text>
          </View>
        </View>
        <View style={[styles.balanceCard, { borderLeftColor: balance >= 0 ? GREEN : RED }]}>
          <Text style={styles.summaryLabel}>Balance de {selectedLabel}</Text>
          <Text style={[styles.balanceValue, { color: balance >= 0 ? GREEN : RED }]}>
            {formatMoney(balance)}
          </Text>
        </View>

        {/* Bar chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Ingresos vs Gastos · últimos 6 meses</Text>
          {ingData.some(v => v > 0) || gasData.some(v => v > 0) ? (
            <>
              <BarChart
                data={{
                  labels: chartLabels,
                  datasets: [{ data: ingData, color: () => '#22c55e' }],
                }}
                width={width - 64}
                height={180}
                chartConfig={{ ...chartCfg, color: (o = 1) => `rgba(34,197,94,${o})` }}
                style={styles.chart}
                fromZero
                showValuesOnTopOfBars={false}
                withInnerLines={false}
              />
              <View style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: '#22c55e' }]} />
                <Text style={styles.legendText}>Ingresos</Text>
                <View style={[styles.legendDot, { backgroundColor: RED }]} />
                <Text style={styles.legendText}>Gastos</Text>
              </View>
            </>
          ) : (
            <View style={styles.noData}>
              <Ionicons name="bar-chart-outline" size={36} color={GRAY} />
              <Text style={styles.noDataText}>Sin datos suficientes</Text>
            </View>
          )}
        </View>

        {/* Pie chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Gastos por categoría · {selectedLabel}</Text>
          {pieData.length > 0 ? (
            <PieChart
              data={pieData}
              width={width - 64}
              height={180}
              chartConfig={chartCfg}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="8"
              absolute={false}
            />
          ) : (
            <View style={styles.noData}>
              <Ionicons name="pie-chart-outline" size={36} color={GRAY} />
              <Text style={styles.noDataText}>Sin gastos en {selectedLabel}</Text>
            </View>
          )}
        </View>

        {/* Top transactions */}
        {monthTx.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Mayores movimientos · {selectedLabel}</Text>
            {monthTx
              .sort((a, b) => b.monto - a.monto)
              .slice(0, 5)
              .map(tx => (
                <View key={tx.id} style={styles.topTxRow}>
                  <View style={[styles.topTxDot, { backgroundColor: tx.categoriaColor || BLUE }]} />
                  <Text style={styles.topTxName} numberOfLines={1}>{tx.descripcion}</Text>
                  <Text style={[styles.topTxAmt, { color: tx.tipo === 'ingreso' ? GREEN : RED }]}>
                    {tx.tipo === 'ingreso' ? '+' : '-'}{formatMoney(tx.monto)}
                  </Text>
                </View>
              ))}
          </View>
        )}

        <View style={{ height: 32 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: BG },
  header:             { backgroundColor: BLUE_DK, paddingTop: 56, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle:        { fontSize: 18, fontWeight: '700', color: WHITE },
  body:               { padding: 16 },
  monthScroll:        { marginBottom: 16 },
  monthPill:          { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: WHITE, marginRight: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  monthPillActive:    { backgroundColor: BLUE, borderColor: BLUE },
  monthPillText:      { fontSize: 13, color: GRAY, fontWeight: '600' },
  monthPillTextActive:{ color: WHITE },
  summaryRow:         { flexDirection: 'row', gap: 12, marginBottom: 12 },
  summaryCard:        { flex: 1, backgroundColor: WHITE, borderRadius: 14, padding: 14, borderLeftWidth: 4, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  summaryLabel:       { fontSize: 12, color: GRAY, marginBottom: 4 },
  summaryValue:       { fontSize: 16, fontWeight: '700' },
  balanceCard:        { backgroundColor: WHITE, borderRadius: 14, padding: 14, borderLeftWidth: 4, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  balanceValue:       { fontSize: 22, fontWeight: '800' },
  chartCard:          { backgroundColor: WHITE, borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  chartTitle:         { fontSize: 14, fontWeight: '700', color: BLUE_DK, marginBottom: 12 },
  chart:              { borderRadius: 8, marginLeft: -8 },
  legendRow:          { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, justifyContent: 'center' },
  legendDot:          { width: 10, height: 10, borderRadius: 5 },
  legendText:         { fontSize: 12, color: GRAY },
  noData:             { alignItems: 'center', paddingVertical: 24 },
  noDataText:         { color: GRAY, fontSize: 14, marginTop: 8 },
  topTxRow:           { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', gap: 10 },
  topTxDot:           { width: 10, height: 10, borderRadius: 5 },
  topTxName:          { flex: 1, fontSize: 13, color: '#1e293b' },
  topTxAmt:           { fontSize: 13, fontWeight: '700' },
});
