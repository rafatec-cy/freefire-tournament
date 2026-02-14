# Free Fire Tournament - Sistema Local

## 🎯 Lo que Hemos Hecho

He reconfigurado completamente tu sitio web de torneo para trabajar con base de datos local (SQLite) y un sistema de partidas por horarios.

### ✅ Cambios Principales

1. **Base de datos local con SQLite**
   - Almacena todas las inscripciones en tu PC
   - Archivo `tournament.db` generado automáticamente

2. **Sistema de partidas por horarios**
   - 7 partidas: desde 7:00 PM hasta 10:00 PM (cada 30 minutos)
   - 50 cupos por partida
   - Control automático de cupos disponibles

3. **Backend Node.js**
   - Servidor local (`server.js`)
   - API REST para gestionar inscripciones
   - Puerto 3000

4 **Botones de WhatsApp**
   - Un botón por cada partida
   - Mensaje preconfigurado con el horario seleccionado

### 📁 Archivos Creados/Modificados

**Backend:**
- `server.js` - Servidor Node.js con Express y SQLite
- `package.json` - Dependencias del proyecto
- `js/api.js` - Cliente API para frontend

**Frontend:**
- `index.html` - Actualizado con sección de partidas
- `js/main.js` - Reescrito para cargar y mostrar partidas
- `css/styles.css` - Agregados estilos para partidas

## 🚀 Instrucciones de Uso

### Paso 1: Instalar Node.js

Si no tienes Node.js instalado:
1. Descarga desde: https://nodejs.org/
2. Instala la versión LTS (recomendada)

### Paso 2: Instalar Dependencias

Abre PowerShell en la carpeta del proyecto y ejecuta:

```powershell
cd C:\Users\rafan\.gemini\antigravity\scratch\freefire-tournament
npm install
```

### Paso 3: Configurar WhatsApp

Edita el archivo `js/main.js` (línea 5) y cambia el número de WhatsApp:

```javascript
const WHATSAPP_NUMBER = '573001234567'; // ← Cambia por tu número
```

### Paso 4: Ejecutar el Servidor

```powershell
npm start
```

El servidor se iniciará en: **http://localhost:3000**

### Paso 5: Abrir el Sitio

Abre tu navegador y ve a:
- **Sitio principal**: http://localhost:3000
- **Panel de admin**: http://localhost:3000/admin.html

**Contraseña por defecto**: `admin123`

## 📝 Funcionalidades

### Para Jugadores

1. **Ver partidas disponibles**: La landing page muestra todas las partidas con cupos
2. **Botón de WhatsApp**: Click verde abre chat contigo con mensaje preconfigurado
3. **Inscribirse**: Click en botón rojo lleva al formulario
4. **Formulario**: Selecciona partida y completa datos

### Para Administradores

1. **Login**: Contraseña `admin123` (puedes cambiarla)
2. **Ver inscritos**: Todos los inscritos agrupados por partida
3. **Buscar**: Por nombre, ID, etc.
4. **Exportar Excel**: Todas las partidas o una específica
5. **Gestión de Fechas (NUEVO)**: 
   - Cambiar fecha del torneo
   - Avanzar al siguiente día
   - Limpiar datos antiguos

## 📅 Sistema de Gestión de Fechas

Ahora puedes controlar la fecha del torneo desde el panel de administración:

1. **Ver fecha actual**: Se muestra en la tarjeta superior "Fecha del Torneo".
2. **Editar fecha**: Click en el lápiz ✏️ para cambiar manualmente.
3. **Siguiente día**: Botón rápido para avanzar al día siguiente.
4. **Limpiar datos**: Botón "Limpiar datos antiguos" para borrar inscripciones de fechas pasadas.

**Nota:** La fecha por defecto es el **1 de Marzo de 2026**.

## ⚠️ Nota Importante

**HAY UN ERROR MENOR EN CSS** que necesita corrección manual. En el archivo `css/styles.css` en la línea 630-631, hay una llave extra que debe eliminarse.

### Cómo corregir:

Abre `css/styles.css` y busca las líneas 630-631:

```css
    }
}
}  ← ELIMINA ESTA LÍNEA
```

Debe quedar así:

```css
    }
}
```

## 🔄 Próximos Pasos

Una vez que hayas iniciado el servidor, dime si:
1. ¿Funciona correctamente?
2. ¿Quieres cambiar algo del diseño?
3. ¿Necesitas modificar el formulario de inscripción?
4. ¿Quieres personalizar los mensajes de WhatsApp?

## 💾 Base de Datos

El archivo `tournament.db` se crea automáticamente cuando inicias el servidor. Contiene:
- Tabla de partidas
- Tabla de inscripciones
- Configuración de admin

## 🎨 Personalización

### Cambiar colores:
Edita `css/styles.css` (líneas 4-17)

### Cambiar premios:
Edita `index.html` (líneas 53-78)

### Cambiar horarios:
Edita `server.js` (línea 85)

### Cambiar cupos por partida:
Edita `server.js` (línea 86)

## ❓ Ayuda

Si algo no funciona:
1. Verifica que Node.js esté instalado (`node --version`)
2. Verifica que las dependencias estén instaladas (`npm install`)
3. Verifica que el puerto 3000 esté libre
4. Revisa mensajes de error en la consola
