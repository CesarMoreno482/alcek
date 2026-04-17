import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const BLUE    = '#2E75B6';
const BLUE_DK = '#1F4E79';
const GRAY    = '#6b7280';
const GRAY_LT = '#f3f4f6';
const BORDER  = '#d1d5db';
const WHITE   = '#ffffff';
const RED     = '#ef4444';

export default function AuthScreen() {
  const { login, register } = useApp();
  const [mode, setMode]         = useState('login'); // 'login' | 'register'
  const [nombre, setNombre]     = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handle = async () => {
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Completa todos los campos.');
      return;
    }
    if (mode === 'register' && !nombre.trim()) {
      setError('Escribe tu nombre.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setLoading(true);
    const result = mode === 'login'
      ? await login(email, password)
      : await register(nombre, email, password);
    setLoading(false);
    if (!result.ok) setError(result.msg);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <View style={styles.logoWrap}>
          <View style={styles.logoBox}>
            <Text style={styles.logoLetter}>A</Text>
          </View>
          <Text style={styles.appName}>ALCEK</Text>
          <Text style={styles.appSub}>Gestión financiera personal</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
          </Text>

          {mode === 'register' && (
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Nombre completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Tu nombre"
                value={nombre}
                onChangeText={setNombre}
                autoCapitalize="words"
                placeholderTextColor={GRAY}
              />
            </View>
          )}

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              style={styles.input}
              placeholder="usuario@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={GRAY}
            />
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Contraseña</Text>
            <View style={styles.passWrap}>
              <TextInput
                style={[styles.input, styles.passInput]}
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                placeholderTextColor={GRAY}
              />
              <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPass(!showPass)}>
                <Ionicons name={showPass ? 'eye-off' : 'eye'} size={20} color={GRAY} />
              </TouchableOpacity>
            </View>
          </View>

          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={RED} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity style={styles.btnPrimary} onPress={handle} disabled={loading}>
            {loading
              ? <ActivityIndicator color={WHITE} />
              : <Text style={styles.btnPrimaryText}>
                  {mode === 'login' ? 'Iniciar sesión' : 'Registrarme'}
                </Text>
            }
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.divLine} />
            <Text style={styles.divText}>o</Text>
            <View style={styles.divLine} />
          </View>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
          >
            <Text style={styles.btnSecondaryText}>
              {mode === 'login' ? 'Crear cuenta nueva' : 'Ya tengo cuenta'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.legal}>Al ingresar aceptas los Términos de uso de ALCEK</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: BLUE_DK },
  scroll:       { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logoWrap:     { alignItems: 'center', marginBottom: 32 },
  logoBox:      { width: 72, height: 72, borderRadius: 20, backgroundColor: BLUE, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  logoLetter:   { fontSize: 40, fontWeight: '800', color: WHITE },
  appName:      { fontSize: 28, fontWeight: '700', color: WHITE, letterSpacing: 2 },
  appSub:       { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  card:         { width: '100%', backgroundColor: WHITE, borderRadius: 20, padding: 24, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, elevation: 8 },
  cardTitle:    { fontSize: 20, fontWeight: '700', color: BLUE_DK, marginBottom: 20, textAlign: 'center' },
  fieldWrap:    { marginBottom: 16 },
  label:        { fontSize: 13, fontWeight: '600', color: GRAY, marginBottom: 6 },
  input:        { borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111', backgroundColor: GRAY_LT },
  passWrap:     { position: 'relative' },
  passInput:    { paddingRight: 46 },
  eyeBtn:       { position: 'absolute', right: 14, top: 13 },
  errorBox:     { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fef2f2', borderRadius: 8, padding: 10, marginBottom: 12 },
  errorText:    { color: RED, fontSize: 13, flex: 1 },
  btnPrimary:   { backgroundColor: BLUE, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  btnPrimaryText:{ color: WHITE, fontSize: 16, fontWeight: '700' },
  dividerRow:   { flexDirection: 'row', alignItems: 'center', marginVertical: 16, gap: 8 },
  divLine:      { flex: 1, height: 1, backgroundColor: BORDER },
  divText:      { color: GRAY, fontSize: 13 },
  btnSecondary: { borderWidth: 1.5, borderColor: BLUE, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  btnSecondaryText: { color: BLUE, fontSize: 15, fontWeight: '600' },
  legal:        { color: 'rgba(255,255,255,0.5)', fontSize: 11, textAlign: 'center', marginTop: 24 },
});
