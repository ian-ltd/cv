# 🔧 Guide des Paramètres du Site

Ce guide vous explique comment personnaliser tous les aspects de votre site CV.

---

## 📋 Accéder aux paramètres

1. **Connectez-vous en mode admin** (bouton "Mode Admin" en haut à droite)
2. Cliquez sur le bouton **"⚙️ Paramètres"** dans le panneau d'administration
3. Le modal des paramètres s'ouvre avec toutes les options disponibles

---

## ⚙️ Sections des paramètres

### 1. 📝 Informations générales

#### Titre du site
- **Ce que c'est** : Le texte qui apparaît dans l'onglet du navigateur
- **Exemple** : "Jean Dupont - Développeur Full Stack"
- **Impact SEO** : Très important pour le référencement

#### Description du site
- **Ce que c'est** : Méta-description utilisée par les moteurs de recherche
- **Exemple** : "Portfolio et CV de Jean Dupont, développeur Full Stack spécialisé en React et Node.js"
- **Limite recommandée** : 150-160 caractères
- **Impact SEO** : Crucial pour les résultats de recherche Google

#### Mots-clés
- **Ce que c'est** : Mots-clés SEO (séparés par des virgules)
- **Exemple** : "développeur web, javascript, react, portfolio, cv"
- **Impact SEO** : Aide les moteurs de recherche à comprendre votre contenu

---

### 2. 🖼️ Favicon

#### URL du favicon
- **Ce que c'est** : La petite icône qui apparaît dans l'onglet du navigateur
- **Formats supportés** : `.ico`, `.png`, `.svg`
- **Taille recommandée** : 32x32 ou 64x64 pixels
- **Exemple d'URL** : `https://example.com/favicon.ico`

#### Aperçu en direct
- Une prévisualisation s'affiche automatiquement quand vous entrez une URL
- Si l'image ne s'affiche pas, vérifiez que l'URL est correcte

**💡 Astuce** : Utilisez un service gratuit comme [favicon.io](https://favicon.io) pour créer votre favicon.

---

### 3. 🌓 Mode sombre/clair

#### Activer le bouton de changement de thème
- **Cochez cette option** pour permettre aux visiteurs de basculer entre mode clair et sombre
- Un bouton flottant apparaît en bas à droite de la page
- Le bouton est masqué pour les visiteurs si cette option est désactivée

#### Thème par défaut
- **Sombre** : Recommandé pour un look moderne et professionnel
- **Clair** : Recommandé pour une meilleure lisibilité en plein jour

#### Persistance du choix
- Le choix du visiteur est sauvegardé dans son navigateur
- Il retrouvera son thème préféré lors de sa prochaine visite

---

### 4. 🔤 Typographie

#### Police principale
Choisissez parmi 6 polices Google Fonts populaires :

1. **Inter** (par défaut) - Moderne et très lisible
2. **Roboto** - Classique de Google, excellent rendu sur tous les écrans
3. **Open Sans** - Humaniste et accueillante
4. **Poppins** - Géométrique et élégante
5. **Montserrat** - Moderne avec du caractère
6. **Lato** - Professionnelle et chaleureuse

**Note** : La police se charge automatiquement depuis Google Fonts.

---

## 🎨 Utilisation du mode clair/sombre

### Pour l'admin :
1. Activez l'option dans les paramètres
2. Choisissez le thème par défaut
3. Cliquez sur "Appliquer les paramètres"

### Pour les visiteurs :
1. Un bouton flottant 🌙 apparaît en bas à droite
2. Cliquer dessus bascule entre les modes
3. L'icône change : 🌙 (mode sombre) ↔️ ☀️ (mode clair)

### Comportement automatique :
- **Première visite** : Le thème par défaut défini par l'admin s'applique
- **Visites suivantes** : Le choix du visiteur est mémorisé
- **Responsive** : Le bouton s'adapte aux écrans mobiles

---

## 🎯 Bonnes pratiques

### Titre du site
✅ **Bon** : "Marie Martin - Designer UX/UI"
✅ **Bon** : "Portfolio de Pierre Dubois | Développeur Front-end"
❌ **Mauvais** : "Mon site" (trop vague)
❌ **Mauvais** : "Bienvenue sur mon portfolio personnel de développeur web full stack spécialisé..." (trop long)

### Description
✅ **Bon** : "Portfolio de Marie Martin, designer UX/UI avec 5 ans d'expérience. Spécialisée en design d'interfaces mobiles et accessibilité."
❌ **Mauvais** : "Site web" (trop court)
❌ **Mauvais** : Une description de 300 mots (trop long, sera tronquée)

### Mots-clés
✅ **Bon** : "designer ux ui, portfolio design, expérience utilisateur, interfaces mobiles"
❌ **Mauvais** : "design, web, site, internet" (trop génériques)

### Favicon
✅ **Bon** : Logo simplifié avec 1-2 couleurs
✅ **Bon** : Initiales (ex: "JD" pour Jean Dupont)
❌ **Mauvais** : Image complexe avec du texte (illisible en petit)

---

## 🔄 Réinitialisation

Si vous voulez revenir aux paramètres par défaut :

1. En mode admin, ouvrez les paramètres
2. Videz tous les champs
3. Cliquez sur "Appliquer les paramètres"
4. Le site reviendra à sa configuration d'origine

---

## 💾 Sauvegarde

- Tous les paramètres sont sauvegardés automatiquement dans le **localStorage** du navigateur
- Les paramètres persistent entre les sessions
- Utilisez le bouton "💾 Sauvegarder" pour sauvegarder tout le contenu du CV

---

## 🌐 Compatibilité

### Navigateurs supportés :
- ✅ Chrome/Edge (v90+)
- ✅ Firefox (v88+)
- ✅ Safari (v14+)
- ✅ Opera (v76+)

### Fonctionnalités :
- ✅ Mode sombre/clair : Tous les navigateurs modernes
- ✅ Google Fonts : Chargement automatique
- ✅ Favicon dynamique : Tous les navigateurs
- ✅ Meta tags : SEO optimisé

---

## 🐛 Résolution de problèmes

### Le favicon ne s'affiche pas
- Vérifiez que l'URL est accessible
- Essayez un format différent (.png au lieu de .ico)
- Videz le cache du navigateur (Ctrl+Shift+R)

### La police ne change pas
- Attendez quelques secondes (chargement depuis Google Fonts)
- Rafraîchissez la page
- Vérifiez votre connexion internet

### Le mode clair/sombre ne fonctionne pas
- Vérifiez que l'option est bien activée dans les paramètres
- Le bouton doit être visible en bas à droite
- Essayez de vider le localStorage du navigateur

### Les paramètres ne se sauvent pas
- Vérifiez que le localStorage est activé dans votre navigateur
- En navigation privée, les données ne persistent pas
- Vérifiez l'espace disponible dans le localStorage

---

## 📊 Impact sur les performances

- **Favicon** : Chargement unique, ~1-5 KB
- **Google Fonts** : ~20-50 KB par police (mise en cache par le navigateur)
- **Meta tags** : Aucun impact (texte uniquement)
- **Mode clair/sombre** : CSS uniquement, aucun impact performance

---

## 🚀 Conseils avancés

### Pour le SEO
1. Utilisez un titre unique et descriptif
2. Rédigez une description attractive de 150 caractères
3. Utilisez 5-10 mots-clés pertinents
4. Ajoutez un favicon professionnel

### Pour l'expérience utilisateur
1. Activez le mode clair/sombre pour l'accessibilité
2. Choisissez une police lisible (Inter ou Open Sans recommandées)
3. Utilisez un favicon qui représente votre identité

### Pour la cohérence visuelle
1. Assurez-vous que le favicon correspond aux couleurs de votre site
2. Choisissez une police qui s'harmonise avec votre design
3. Testez les deux thèmes (clair et sombre) avant de publier

---

## ✅ Checklist avant publication

- [ ] Titre du site personnalisé
- [ ] Description SEO rédigée (150 caractères max)
- [ ] Mots-clés pertinents ajoutés
- [ ] Favicon créé et testé
- [ ] Police choisie et testée
- [ ] Mode clair/sombre configuré
- [ ] Thème par défaut défini
- [ ] Testé sur mobile et desktop
- [ ] Testé dans différents navigateurs

---

Profitez de toutes ces options pour créer un CV parfaitement personnalisé ! 🎨✨
