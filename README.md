# Página Web de Inscripciones - Torneo Free Fire 🔥

Página web profesional para gestionar inscripciones de torneos de Free Fire con diseño gamer, base de datos en tiempo real y panel de administrador.

## 🎮 Características

### Landing Page
- Diseño gamer profesional con colores negro, rojo y amarillo
- Información del torneo y premios destacados
- Contador de cupos en tiempo real
- Animaciones suaves y responsive
- Secciones informativas sobre el torneo

### Formulario de Inscripción
- Campos completos: nombre, ID FF, nombre en juego, WhatsApp, horario
- Upload de comprobante de pago con preview
- Validación en tiempo real
- Verificación automática de cupos disponibles
- Confirmación con número de inscripción

### Panel de Administrador
- Autenticación segura con Firebase Auth
- Dashboard con estadísticas en tiempo real
- Tabla de todos los inscritos
- Búsqueda por nombre, ID o nombre en juego
- Visualización de comprobantes de pago
- Exportación de datos a Excel

## 📋 Requisitos

- Cuenta de Firebase (gratuita)
- Navegador web moderno
- Editor de código (VS Code recomendado)

## 🚀 Configuración

### 1. Crear Proyecto Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto
3. Habilita los siguientes servicios:
   - **Firestore Database** (modo producción)
   - **Storage** (para comprobantes)
   - **Authentication** (Email/Password)

### 2. Configurar Firebase

1. En la consola de Firebase, ve a la configuración del proyecto
2. Copia la configuración de Firebase
3. Abre `js/firebase-config.js`
4. Reemplaza los valores con tu configuración:

```javascript
const firebaseConfig = {
    apiKey: "TU_API_KEY",
    authDomain: "tu-proyecto.firebaseapp.com",
    projectId: "tu-proyecto-id",
    storageBucket: "tu-proyecto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef123456"
};
```

### 3. Configurar Reglas de Firestore

En Firebase Console > Firestore Database > Reglas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /config/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /registrations/{document} {
      allow read: if request.auth != null;
      allow create: if true;
      allow delete: if request.auth != null;
    }
  }
}
```

### 4. Configurar Reglas de Storage

En Firebase Console > Storage > Reglas:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /comprobantes/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.resource.size < 5 * 1024 * 1024
                   && request.resource.contentType.matches('image/.*');
    }
  }
}
```

### 5. Crear Usuario Administrador

En Firebase Console > Authentication:

1. Habilita "Email/Password" como método de acceso
2. Agrega un usuario manualmente con tu email y contraseña
3. Usa estas credenciales para acceder al panel de admin

### 6. Inicializar Configuración del Torneo

La primera vez que alguien visite la landing page, se creará automáticamente el documento de configuración. También puedes crearlo manualmente en Firestore:

Colección: `config`
Documento ID: `tournament`

```json
{
  "currentCupos": 0,
  "maxCupos": 50,
  "isOpen": true
}
```

## 📁 Estructura del Proyecto

```
freefire-tournament/
├── index.html              # Landing page principal
├── registro.html           # Formulario de inscripción
├── admin.html             # Panel de administrador
├── css/
│   ├── styles.css         # Estilos principales
│   └── animations.css     # Animaciones
├── js/
│   ├── firebase-config.js # Configuración Firebase
│   ├── main.js           # Lógica landing page
│   ├── registro.js       # Lógica formulario
│   └── admin.js          # Lógica panel admin
├── images/               # Logos e imágenes
├── firebase.json         # Config para deployment
└── README.md            # Este archivo
```

## 🌐 Deployment con Firebase Hosting

### Instalación de Firebase CLI

```bash
npm install -g firebase-tools
```

### Inicializar Firebase Hosting

```bash
# Login a Firebase
firebase login

# Inicializar proyecto (en la carpeta del proyecto)
firebase init hosting

# Selecciona:
# - Use an existing project: [tu proyecto]
# - Public directory: . (punto, directorio actual)
# - Configure as single-page app: No
# - Set up automatic builds: No
# - Overwrite files: No
```

### Deploy

```bash
# Deploy a Firebase Hosting
firebase deploy

# Solo hosting
firebase deploy --only hosting
```

Tu sitio estará disponible en: `https://tu-proyecto.web.app`

## 🎨 Personalización

### Cambiar Colores

Edita las variables en `css/styles.css`:

```css
:root {
    --color-red-primary: #ff2e2e;
    --color-gold-primary: #ffd700;
    /* ... otros colores */
}
```

### Cambiar Límite de Cupos

En Firestore, edita el documento `config/tournament` y modifica `maxCupos`.

### Personalizar Información del Torneo

Edita `index.html` y modifica:
- Nombre del torneo (líneas 35-36)
- Premios (líneas 50-80)
- Información del torneo (líneas 100-140)

## 📱 Uso

### Para Participantes

1. Visitar la página principal
2. Ver cupos disponibles en tiempo real
3. Hacer clic en "Inscribirme"
4. Completar formulario y subir comprobante
5. Recibir número de inscripción

### Para Administradores

1. Acceder a `/admin.html`
2. Iniciar sesión con credenciales de Firebase Auth
3. Ver estadísticas y todos los inscritos
4. Buscar participantes específicos
5. Ver comprobantes de pago
6. Exportar datos a Excel

## 🔧 Solución de Problemas

### El contador de cupos no actualiza
- Verifica que Firebase esté correctamente configurado
- Revisa la consola del navegador para errores
- Confirma que el documento `config/tournament` existe

### No puedo subir comprobantes
- Verifica que las reglas de Storage estén configuradas
- Confirma que la imagen sea menor a 5MB
- Revisa que sea un formato de imagen válido

### No puedo iniciar sesión en admin
- Verifica que el usuario exista en Firebase Authentication
- Confirma que el método Email/Password esté habilitado
- Revisa las credenciales

## 📞 Soporte

Para problemas técnicos:
1. Revisa la consola del navegador (F12)
2. Verifica la configuración de Firebase
3. Confirma que todas las reglas estén correctas

## 📄 Licencia

Este proyecto es de código abierto y puede ser usado libremente para torneos de Free Fire.

---

**¡Buena suerte con tu torneo!** 🎮🔥
