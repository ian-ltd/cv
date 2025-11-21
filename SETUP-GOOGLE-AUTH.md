# 🔐 Configuration de l'authentification Google avec Firebase

Ce guide vous explique comment configurer l'authentification Google pour votre site CV afin que seul votre compte Google puisse accéder au mode admin.

---

## 📋 Prérequis

- Un compte Google
- 15 minutes de configuration
- Aucune carte de crédit requise (Firebase offre un plan gratuit généreux)

---

## 🚀 Étape 1 : Créer un projet Firebase

1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Cliquez sur **"Ajouter un projet"** (ou "Add project")
3. Donnez un nom à votre projet, par exemple : `mon-cv-site`
4. Cliquez sur **Continuer**
5. Désactivez Google Analytics (optionnel, pas nécessaire pour ce projet)
6. Cliquez sur **Créer le projet**
7. Attendez quelques secondes que Firebase configure votre projet
8. Cliquez sur **Continuer**

---

## 🔥 Étape 2 : Activer l'authentification Google

1. Dans le menu de gauche de Firebase Console, cliquez sur **Authentication**
2. Cliquez sur le bouton **Get started** (Commencer)
3. Allez dans l'onglet **Sign-in method** (Méthodes de connexion)
4. Trouvez **Google** dans la liste
5. Cliquez dessus, puis activez le bouton
6. Sélectionnez votre email de support (n'importe quel email du projet)
7. Cliquez sur **Enregistrer**

---

## 🌐 Étape 3 : Enregistrer votre application web

1. Sur la page d'accueil de votre projet Firebase, cliquez sur l'icône **Web** `</>`
   - Si vous ne voyez pas la page d'accueil, cliquez sur l'icône ⚙️ en haut → **Paramètres du projet**
2. Donnez un nom à votre application (ex: "CV Site Web")
3. **NE PAS** cocher "Configurer Firebase Hosting" pour l'instant
4. Cliquez sur **Enregistrer l'application**
5. Firebase va afficher un bloc de code qui ressemble à ceci :

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "mon-cv-site.firebaseapp.com",
  projectId: "mon-cv-site",
  storageBucket: "mon-cv-site.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
};
```

**📝 COPIEZ ces valeurs !** Vous en aurez besoin à l'étape suivante.

6. Cliquez sur **Continuer vers la console**

---

## ⚙️ Étape 4 : Configurer le fichier firebase-config.js

1. Ouvrez le fichier **`firebase-config.js`** dans votre éditeur de code
2. Remplacez les valeurs de l'objet `firebaseConfig` par celles que vous avez copiées :

```javascript
const firebaseConfig = {
    apiKey: "COLLEZ_VOTRE_API_KEY_ICI",
    authDomain: "COLLEZ_VOTRE_AUTH_DOMAIN_ICI",
    projectId: "COLLEZ_VOTRE_PROJECT_ID_ICI",
    storageBucket: "COLLEZ_VOTRE_STORAGE_BUCKET_ICI",
    messagingSenderId: "COLLEZ_VOTRE_MESSAGING_SENDER_ID_ICI",
    appId: "COLLEZ_VOTRE_APP_ID_ICI"
};
```

3. **IMPORTANT** : Remplacez `AUTHORIZED_EMAIL` par votre email Google :

```javascript
const AUTHORIZED_EMAIL = "votre.email@gmail.com";
```

Par exemple :
```javascript
const AUTHORIZED_EMAIL = "jean.dupont@gmail.com";
```

4. **Sauvegardez** le fichier

---

## 🔒 Étape 5 : Configurer les domaines autorisés

Pour que l'authentification fonctionne, vous devez ajouter votre domaine :

### Pour tester en local :

1. Dans Firebase Console, allez dans **Authentication** → **Settings** → **Authorized domains**
2. `localhost` devrait déjà être autorisé par défaut
3. Si vous utilisez un autre port ou domaine local, ajoutez-le ici

### Pour déployer en production :

1. Ajoutez votre nom de domaine (ex: `mon-cv.com`)
2. Firebase autorise automatiquement `*.firebaseapp.com` et `*.web.app`

---

## 🧪 Étape 6 : Tester l'authentification

1. Ouvrez **`index.html`** dans votre navigateur
   - En local : `file:///chemin/vers/votre/index.html`
   - Ou avec un serveur local (recommandé) :
     ```bash
     # Avec Python 3
     python -m http.server 8000

     # Avec Node.js (npx)
     npx serve

     # Avec PHP
     php -S localhost:8000
     ```

2. Cliquez sur le bouton **"Mode Admin"** en haut à droite
3. Cliquez sur **"Se connecter avec Google"**
4. Sélectionnez votre compte Google autorisé
5. Si tout est bien configuré, vous devriez voir un message de bienvenue et accéder au mode admin ! ✅

---

## ⚠️ Résolution des problèmes

### Erreur : "Firebase n'est pas configuré"
- Vérifiez que le fichier `firebase-config.js` est bien chargé dans `index.html`
- Vérifiez que vous avez bien remplacé les valeurs dans `firebaseConfig`

### Erreur : "Accès refusé"
- Vérifiez que `AUTHORIZED_EMAIL` correspond exactement à l'email du compte Google que vous utilisez
- L'email est sensible à la casse et aux espaces

### Erreur : "auth/unauthorized-domain"
- Ajoutez votre domaine dans Firebase Console → Authentication → Settings → Authorized domains

### Erreur : La popup ne s'ouvre pas
- Vérifiez que votre navigateur n'a pas bloqué la popup
- Utilisez un serveur local plutôt que d'ouvrir le fichier directement (`file://`)

### Erreur : "Firebase is not defined"
- Vérifiez que les scripts Firebase sont bien chargés avant `firebase-config.js` dans `index.html`
- Vérifiez votre connexion internet

---

## 🔐 Sécurité

### ✅ Bonnes pratiques :

1. **Ne partagez JAMAIS** votre fichier `firebase-config.js` avec les valeurs réelles sur GitHub ou en public
2. Utilisez les **Firebase Security Rules** pour protéger vos données :
   ```
   Firebase Console → Firestore/Storage → Rules
   ```
3. Activez **App Check** pour une sécurité supplémentaire (optionnel)
4. Changez `AUTHORIZED_EMAIL` si vous voulez autoriser un autre compte

### 📝 Pour plusieurs admins :

Modifiez la vérification dans `script.js` :

```javascript
const AUTHORIZED_EMAILS = [
    "admin1@gmail.com",
    "admin2@gmail.com",
    "admin3@gmail.com"
];

// Dans handleGoogleSignIn, remplacez la condition :
if (AUTHORIZED_EMAILS.includes(user.email)) {
    // ... reste du code
}
```

---

## 🌐 Déploiement (Optionnel)

### Option 1 : Firebase Hosting (Gratuit)

```bash
# Installer Firebase CLI
npm install -g firebase-tools

# Se connecter
firebase login

# Initialiser Firebase dans votre projet
firebase init hosting

# Déployer
firebase deploy
```

### Option 2 : GitHub Pages

1. Créez un repo GitHub
2. Pushez votre code
3. Allez dans Settings → Pages
4. Sélectionnez la branche `main` et le dossier `/`
5. Votre site sera accessible sur `https://votre-username.github.io/nom-repo`

**⚠️ N'oubliez pas** d'ajouter votre domaine GitHub Pages dans les domaines autorisés de Firebase !

---

## 📚 Ressources utiles

- [Documentation Firebase Authentication](https://firebase.google.com/docs/auth)
- [Documentation Google Sign-In](https://firebase.google.com/docs/auth/web/google-signin)
- [Firebase Console](https://console.firebase.google.com/)
- [Stack Overflow - Firebase](https://stackoverflow.com/questions/tagged/firebase)

---

## ✅ Checklist finale

Avant de déployer en production, vérifiez :

- [ ] Firebase est configuré avec vos vraies valeurs
- [ ] `AUTHORIZED_EMAIL` contient le bon email
- [ ] L'authentification fonctionne en local
- [ ] Votre domaine est ajouté dans les domaines autorisés Firebase
- [ ] Le fichier `firebase-config.js` n'est **PAS** partagé publiquement avec vos vraies clés
- [ ] Vous avez testé la déconnexion
- [ ] Le mot de passe fallback fonctionne toujours (`admin123`)

---

## 🎉 Félicitations !

Vous avez configuré avec succès l'authentification Google pour votre CV !

Seul votre compte Google peut maintenant accéder au mode admin et modifier le contenu de votre CV.

**Besoin d'aide ?** Consultez la documentation Firebase ou ouvrez une issue sur GitHub.
