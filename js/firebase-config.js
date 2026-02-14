// Firebase Configuration
// IMPORTANTE: Reemplaza estos valores con tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyC5TpgFZEVZYVtkIHLDqtyYLDnndgjaW6k",
  authDomain: "torneos-d976f.firebaseapp.com",
  projectId: "torneos-d976f",
  storageBucket: "torneos-d976f.firebasestorage.app",
  messagingSenderId: "807917466506",
  appId: "1:807917466506:web:146e949476a9605775ce73",
  measurementId: "G-VSFP4YMZKB"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase services
const db = firebase.firestore();
const auth = firebase.auth();

// Collections
const COLLECTIONS = {
  REGISTRATIONS: 'registrations',
  CONFIG: 'config'
};

// Config document
const CONFIG_DOC = 'tournament';

console.log('Firebase initialized successfully');
