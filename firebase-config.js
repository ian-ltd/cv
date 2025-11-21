// ========================================
// CONFIGURATION FIREBASE
// ========================================
// Configuration de votre projet Firebase

const firebaseConfig = {
    apiKey: "AIzaSyBfHZVRlXDb4Pb0wOv8D0MZnQVgPuVZT0I",
    authDomain: "sitecv-43dc1.firebaseapp.com",
    projectId: "sitecv-43dc1",
    storageBucket: "sitecv-43dc1.firebasestorage.app",
    messagingSenderId: "871513748560",
    appId: "1:871513748560:web:c6c2f41c45bcb9907bcd55",
    measurementId: "G-9HZT5XXDKN"
};

// Email autorisé pour l'accès admin
// ⚠️ IMPORTANT : Seul cet email pourra accéder au mode admin
const AUTHORIZED_EMAIL = "ian.dev.mail@gmail.com";

// Initialiser Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log("✅ Firebase initialisé avec succès");
} catch (error) {
    console.error("❌ Erreur lors de l'initialisation de Firebase:", error);
}

// Exporter pour utilisation dans script.js
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();
