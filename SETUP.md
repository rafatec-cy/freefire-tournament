# INSTRUCCIONES RÁPIDAS DE CONFIGURACIÓN

## 1. Configurar Firebase (IMPORTANTE)

### Crear proyecto en Firebase Console:
https://console.firebase.google.com/

### Habilitar servicios:
✅ Firestore Database
✅ Storage
✅ Authentication (Email/Password)
✅ Hosting (opcional)

### Copiar configuración:
1. Ve a Configuración del proyecto > General
2. Copia tu configuración de Firebase
3. Pégala en: js/firebase-config.js

## 2. Configurar Reglas de Seguridad

### Firestore Rules:
```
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
    }
  }
}
```

### Storage Rules:
```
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

## 3. Crear Usuario Admin

En Firebase Console > Authentication:
1. Habilita Email/Password
2. Agrega usuario manualmente
3. Usa ese email/password para acceder a admin.html

## 4. Probar Localmente

Abre index.html en tu navegador
O usa un servidor local:
- Python: python -m http.server 8000
- VS Code: Live Server extension

## 5. Deploy (Opcional)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## URLs del Proyecto

- Landing Page: index.html
- Registro: registro.html
- Admin: admin.html

## Información de Pago

IMPORTANTE: Configura tu método de pago y actualiza la información en:
- index.html (sección "Cómo Participar")
- O agrega una sección con tus datos de pago

---

¡Listo! Ya puedes usar tu página de inscripciones.
