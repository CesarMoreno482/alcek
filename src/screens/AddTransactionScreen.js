import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { DEFAULT_CATEGORIES } from '../utils/storage';

const BLUE    = '#2E75B6';
const BLUE_DK = '#1F4E79';
const WHITE   = '#ffffff';
const BG      = '#f1f5f9';
const GRAY    = '#64748b';
const GREEN   = '#16a34a';
const RED     = '#dc2626';
const BORDER  = '#e2e8f0';

const ICON_MAP = {
  'shopping-cart': 'cart-outline',
  'car':           'car-outline',
  'home':          'home-outline',
  'heart':         'heart-outline',
  'book':          'book-outline',
  'music':         'musical-notes-outline',
  'tag':           'pricetag-outline',
  'zap':           'flash-outline',
  'briefcase':     'briefcase-outline',
  'laptop':        'laptop-outline',
  'trending-up':   'trending-up-outline',
  'plus-circle':   'add-circle-outline',
  'more-horizontal':'ellipsis-horizontal-outline',
};

export default function AddTransactionScreen({ navigation, route }) {
  const { addTransaction } = useApp();
  const defaultTipo = route?.params?.tipoDefault || 'gasto';

  const [tipo, setTipo]             = useState(defaultTipo);
  const [monto, setMonto]           = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [catSelected, setCatSelected] = useState(null);
  const [saving, setSaving]         = useState(false);

  const cats = DEFAULT_CATEGORIES.filter(c => c.tipo === tipo);

  const handleSave = async () => {
    if (!monto || isNaN(parseFloat(monto)) || parseFloat(monto) <= 0) {
      Alert.alert('Error', 'Ingresa un monto válido mayor a 0.');
      return;
    }
    if (!catSelected) {
      Alert.alert('Error', 'Selecciona una categoría.');
      return;
    }
    if (!descripcion.trim()) {
      Alert.alert('Error', 'Escribe una descripción.');
      return;
    }
    setSaving(true);
    const tx = {
      id:              Date.now().toString(),
      tipo,
      monto:           parseFloat(parseFloat(monto).toFixed(2)),
      descripcion:     descripcion.trim(),
      categoriaId:     catSelected.id,
      categoriaNombre: catSelected.nombre,
      categoriaColor:  catSelected.color,
      categoriaIcono:  catSelected.icono,
      fecha:           new Date().toISOString(),
    };
    await addTransaction(tx);
    setSaving(false);
    Alert.alert('¡Listo!', 'Transacción guardada.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nueva transacción</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">

        {/* Tipo toggle */}
        <View style={styles.typeToggle}>
          <TouchableOpacity
            style={[styles.typeBtn, tipo === 'ingreso' && styles.typeBtnActiveGreen]}
            onPress={() => { setTipo('ingreso'); setCatSelected(null); }}
          >
            <Ionicons name="arrow-up-circle-outline" size={18} color={tipo === 'ingreso' ? WHITE : GREEN} />
            <Text style={[styles.typeBtnText, tipo === 'ingreso' ? { color: WHITE } : { color: GREEN }]}>
              Ingreso
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeBtn, tipo === 'gasto' && styles.typeBtnActiveRed]}
            onPress={() => { setTipo('gasto'); setCatSelected(null); }}
          >
            <Ionicons name="arrow-down-circle-outline" size={18} color={tipo === 'gasto' ? WHITE : RED} />
            <Text style={[styles.typeBtnText, tipo === 'gasto' ? { color: WHITE } : { color: RED }]}>
              Gasto
            </Text>
          </TouchableOpacity>
        </View>

        {/* Monto */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Monto (RD$)</Text>
          <View style={styles.amountRow}>
            <Text style={styles.amountCurrency}>RD$</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              value={monto}
              onChangeText={setMonto}
              keyboardType="decimal-pad"
              placeholderTextColor="#94a3b8"
            />
          </View>
        </View>

        {/* Descripción */}
        <View style={styles.fieldCard}>
          <Text style={styles.fieldLabel}>Descripción</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Ej: Supermercado Nacional"
            value={descripcion}
            onChangeText={setDescripcion}
            maxLength={80}
            placeholderTextColor={GRAY}
          />
        </View>

        {/* Categorías */}
        <View style={styles.catSection}>
          <Text style={styles.catSectionTitle}>Categoría</Text>
          <View style={styles.catGrid}>
            {cats.map(cat => {
              const selected = catSelected?.id === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.catItem,
                    selected && { borderColor: cat.color, borderWidth: 2, backgroundColor: cat.color + '15' }
                  ]}
                  onPress={() => setCatSelected(cat)}
                >
                  <View style={[styles.catIconWrap, { backgroundColor: cat.color + '22' }]}>
                    <Ionicons
                      name={ICON_MAP[cat.icono] || 'cash-outline'}
                      size={20}
                      color={cat.color}
                    />
                  </View>
                  <Text style={[styles.catName, selected && { color: cat.color, fontWeight: '700' }]}
                    numberOfLines={1}>
                    {cat.nombre}
                  </Text>
                  {selected && (
                    <Ionicons name="checkmark-circle" size={14} color={cat.color} style={styles.catCheck} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Guardar */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: tipo === 'ingreso' ? GREEN : RED }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Ionicons name="checkmark-circle" size={22} color={WHITE} />
          <Text style={styles.saveBtnText}>{saving ? 'Guardando...' : 'Guardar transacción'}</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: BG },
  header:           { backgroundColor: BLUE_DK, paddingTop: 56, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle:      { fontSize: 18, fontWeight: '700', color: WHITE },
  body:             { padding: 16 },
  typeToggle:       { flexDirection: 'row', backgroundColor: WHITE, borderRadius: 14, padding: 4, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  typeBtn:          { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 10 },
  typeBtnActiveGreen:{ backgroundColor: GREEN },
  typeBtnActiveRed: { backgroundColor: RED },
  typeBtnText:      { fontSize: 15, fontWeight: '600' },
  amountCard:       { backgroundColor: WHITE, borderRadius: 16, padding: 20, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  amountLabel:      { fontSize: 13, color: GRAY, marginBottom: 8, fontWeight: '600' },
  amountRow:        { flexDirection: 'row', alignItems: 'center', gap: 8 },
  amountCurrency:   { fontSize: 26, fontWeight: '700', color: BLUE_DK },
  amountInput:      { flex: 1, fontSize: 36, fontWeight: '800', color: BLUE_DK },
  fieldCard:        { backgroundColor: WHITE, borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  fieldLabel:       { fontSize: 13, color: GRAY, marginBottom: 8, fontWeight: '600' },
  fieldInput:       { fontSize: 16, color: '#1e293b', borderBottomWidth: 1.5, borderBottomColor: BORDER, paddingBottom: 8 },
  catSection:       { marginBottom: 16 },
  catSectionTitle:  { fontSize: 15, fontWeight: '700', color: BLUE_DK, marginBottom: 12 },
  catGrid:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catItem:          { width: '30%', backgroundColor: WHITE, borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1.5, borderColor: BORDER, position: 'relative' },
  catIconWrap:      { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  catName:          { fontSize: 11, color: GRAY, textAlign: 'center' },
  catCheck:         { position: 'absolute', top: 4, right: 4 },
  saveBtn:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, paddingVertical: 16, marginTop: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 },
  saveBtnText:      { fontSize: 17, fontWeight: '700', color: WHITE },
});
