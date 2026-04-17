# ALCEK — App Móvil MVP
**React Native + Expo · AsyncStorage · APK directo**

---

## Pantallas incluidas
| Pantalla | Descripción |
|---|---|
| Login / Registro | Autenticación local con AsyncStorage |
| Dashboard | Balance del mes, ingresos/gastos, últimas transacciones |
| Nueva Transacción | Registrar ingreso o gasto con categoría |
| Reportes | Gráficas de barras (6 meses) y torta por categoría |

---

## Requisitos previos
- Node.js 18+ → https://nodejs.org
- Expo CLI: `npm install -g expo-cli`
- EAS CLI (para APK): `npm install -g eas-cli`
- Cuenta gratuita en https://expo.dev

---

## Instalación y arranque local

```bash
# 1. Entrar a la carpeta del proyecto
cd alcek

# 2. Instalar dependencias
npm install

# 3. Iniciar en modo desarrollo
npx expo start

# Luego escanear el QR con la app "Expo Go" en tu teléfono Android/iPhone
```

---

## Generar APK para instalar en Android

```bash
# 1. Iniciar sesión en Expo (solo la primera vez)
eas login

# 2. Configurar el proyecto (solo la primera vez)
eas build:configure

# 3. Construir el APK
eas build -p android --profile preview

# El APK se genera en la nube (gratis).
# Cuando termina, Expo te manda el link de descarga.
# Descárgalo e instálalo en tu Android.
```

> **Nota**: el build en la nube tarda ~10-15 minutos la primera vez.
> Asegúrate de tener habilitado "Instalar apps desconocidas" en tu Android:
> Ajustes → Seguridad → Instalar aplicaciones desconocidas → activar para el navegador.

---

## Estructura del proyecto

```
alcek/
  App.js                          ← Punto de entrada, navegación
  app.json                        ← Configuración Expo
  eas.json                        ← Configuración build APK
  src/
    context/
      AppContext.js               ← Estado global (login, transacciones)
    screens/
      AuthScreen.js               ← Login + Registro
      DashboardScreen.js          ← Pantalla principal
      AddTransactionScreen.js     ← Nueva transacción
      ReportesScreen.js           ← Gráficas y reportes
    utils/
      storage.js                  ← AsyncStorage helpers + cálculos
```

---

## Funcionamiento del almacenamiento
Todos los datos se guardan **en el teléfono** con AsyncStorage (sin servidor):
- `@alcek_user` → datos del usuario registrado
- `@alcek_logged_in` → sesión activa
- `@alcek_transactions` → lista de todas las transacciones

---

## Cómo usar la app
1. Abrir la app → pantalla de **Login**
2. Primera vez: tocar **"Crear cuenta nueva"** y registrarse
3. En el **Dashboard**: ver balance del mes, agregar transacciones rápido
4. Tocar **"Ingreso"** o **"Gasto"** para registrar un movimiento
5. Seleccionar categoría, escribir descripción y guardar
6. Ir a **Reportes** para ver gráficas del mes
7. **Mantener presionada** una transacción para eliminarla

---

## Próximos pasos (post-MVP)
- Conectar al backend Node.js + PostgreSQL ya diseñado
- Agregar módulo de Presupuestos y Metas de ahorro
- Exportar reportes a PDF/CSV
- Notificaciones push (Expo Notifications)
- Modo oscuro
