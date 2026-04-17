import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER: '@alcek_user',
  TRANSACTIONS: '@alcek_transactions',
  CATEGORIES: '@alcek_categories',
  LOGGED_IN: '@alcek_logged_in',
};

// ── Usuario ──────────────────────────────────────────────────────────────────
export const saveUser = async (user) => {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
};
export const getUser = async () => {
  const raw = await AsyncStorage.getItem(KEYS.USER);
  return raw ? JSON.parse(raw) : null;
};
export const setLoggedIn = async (val) => {
  await AsyncStorage.setItem(KEYS.LOGGED_IN, val ? '1' : '0');
};
export const isLoggedIn = async () => {
  const val = await AsyncStorage.getItem(KEYS.LOGGED_IN);
  return val === '1';
};
export const logout = async () => {
  await AsyncStorage.setItem(KEYS.LOGGED_IN, '0');
};

// ── Transacciones ────────────────────────────────────────────────────────────
export const getTransactions = async () => {
  const raw = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
  return raw ? JSON.parse(raw) : [];
};
export const saveTransaction = async (tx) => {
  const list = await getTransactions();
  const updated = [tx, ...list];
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(updated));
  return updated;
};
export const deleteTransaction = async (id) => {
  const list = await getTransactions();
  const updated = list.filter(t => t.id !== id);
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(updated));
  return updated;
};

// ── Categorías del sistema ───────────────────────────────────────────────────
export const DEFAULT_CATEGORIES = [
  { id: 'c1',  nombre: 'Salario',         tipo: 'ingreso', icono: 'briefcase',      color: '#22c55e' },
  { id: 'c2',  nombre: 'Freelance',       tipo: 'ingreso', icono: 'laptop',         color: '#10b981' },
  { id: 'c3',  nombre: 'Inversiones',     tipo: 'ingreso', icono: 'trending-up',    color: '#059669' },
  { id: 'c4',  nombre: 'Otros ingresos',  tipo: 'ingreso', icono: 'plus-circle',    color: '#16a34a' },
  { id: 'c5',  nombre: 'Alimentación',    tipo: 'gasto',   icono: 'shopping-cart',  color: '#f59e0b' },
  { id: 'c6',  nombre: 'Transporte',      tipo: 'gasto',   icono: 'car',            color: '#8b5cf6' },
  { id: 'c7',  nombre: 'Vivienda',        tipo: 'gasto',   icono: 'home',           color: '#3b82f6' },
  { id: 'c8',  nombre: 'Salud',           tipo: 'gasto',   icono: 'heart',          color: '#ef4444' },
  { id: 'c9',  nombre: 'Educación',       tipo: 'gasto',   icono: 'book',           color: '#06b6d4' },
  { id: 'c10', nombre: 'Entretenimiento', tipo: 'gasto',   icono: 'music',          color: '#ec4899' },
  { id: 'c11', nombre: 'Ropa',            tipo: 'gasto',   icono: 'tag',            color: '#f97316' },
  { id: 'c12', nombre: 'Servicios',       tipo: 'gasto',   icono: 'zap',            color: '#64748b' },
  { id: 'c13', nombre: 'Otros gastos',    tipo: 'gasto',   icono: 'more-horizontal',color: '#94a3b8' },
];

// ── Helpers de cálculo ───────────────────────────────────────────────────────
export const calcBalance = (transactions) => {
  const ingresos = transactions
    .filter(t => t.tipo === 'ingreso')
    .reduce((s, t) => s + t.monto, 0);
  const gastos = transactions
    .filter(t => t.tipo === 'gasto')
    .reduce((s, t) => s + t.monto, 0);
  return { ingresos, gastos, balance: ingresos - gastos };
};

export const formatMoney = (n) => {
  return 'RD$ ' + Number(n).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString('es-DO', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const getCurrentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const filterByMonth = (transactions, monthStr) => {
  return transactions.filter(t => t.fecha.startsWith(monthStr));
};
