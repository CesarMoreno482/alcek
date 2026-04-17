import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getUser, saveUser, setLoggedIn, isLoggedIn, logout as logoutStorage,
  getTransactions, saveTransaction, deleteTransaction,
  calcBalance, getCurrentMonth, filterByMonth,
} from '../utils/storage';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [user, setUser]               = useState(null);
  const [loggedIn, setLoggedInState]  = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]         = useState(true);

  // ── Bootstrap ──────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const logged = await isLoggedIn();
      if (logged) {
        const u  = await getUser();
        const tx = await getTransactions();
        setUser(u);
        setTransactions(tx);
        setLoggedInState(true);
      }
      setLoading(false);
    })();
  }, []);

  // ── Auth ───────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const stored = await getUser();
    if (!stored) return { ok: false, msg: 'No existe una cuenta. Regístrate primero.' };
    if (stored.email !== email.trim().toLowerCase())
      return { ok: false, msg: 'Correo incorrecto.' };
    if (stored.password !== password)
      return { ok: false, msg: 'Contraseña incorrecta.' };
    const tx = await getTransactions();
    setUser(stored);
    setTransactions(tx);
    await setLoggedIn(true);
    setLoggedInState(true);
    return { ok: true };
  };

  const register = async (nombre, email, password) => {
    const existing = await getUser();
    if (existing && existing.email === email.trim().toLowerCase())
      return { ok: false, msg: 'Ya existe una cuenta con ese correo.' };
    const u = { nombre: nombre.trim(), email: email.trim().toLowerCase(), password };
    await saveUser(u);
    await setLoggedIn(true);
    setUser(u);
    setTransactions([]);
    setLoggedInState(true);
    return { ok: true };
  };

  const logout = async () => {
    await logoutStorage();
    setUser(null);
    setTransactions([]);
    setLoggedInState(false);
  };

  // ── Transacciones ──────────────────────────────────────────────────────────
  const addTransaction = async (tx) => {
    const updated = await saveTransaction(tx);
    setTransactions(updated);
  };

  const removeTransaction = async (id) => {
    const updated = await deleteTransaction(id);
    setTransactions(updated);
  };

  // ── Derived ───────────────────────────────────────────────────────────────
  const currentMonth = getCurrentMonth();
  const monthTx      = filterByMonth(transactions, currentMonth);
  const { ingresos, gastos, balance } = calcBalance(monthTx);

  return (
    <AppContext.Provider value={{
      user, loggedIn, loading,
      transactions, monthTx,
      ingresos, gastos, balance,
      login, register, logout,
      addTransaction, removeTransaction,
    }}>
      {children}
    </AppContext.Provider>
  );
};
