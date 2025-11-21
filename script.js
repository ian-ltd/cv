// État de l'application
let isAdminMode = false;
let currentEditingIcon = null;
let currentCard = null;
let blockIdCounter = 1000;
let draggedElement = null;
let currentUser = null; // Utilisateur Firebase connecté

// Éléments DOM
const adminToggle = document.getElementById('adminToggle');
const loginModal = document.getElementById('loginModal');
const adminPanel = document.getElementById('adminPanel');
const cvContent = document.getElementById('cvContent');
const colorModal = document.getElementById('colorModal');
const addBlockModal = document.getElementById('addBlockModal');
const addInnerBlockModal = document.getElementById('addInnerBlockModal');

// Mot de passe admin (fallback)
const ADMIN_PASSWORD = 'admin123';

// === INITIALISATION ===
document.addEventListener('DOMContentLoaded', () => {
    loadSavedData();
    initEventListeners();
    addCardControls();
    initFirebaseAuth();
});

// === GESTION DES ÉVÉNEMENTS ===
function initEventListeners() {
    // Toggle admin
    adminToggle.addEventListener('click', () => {
        if (!isAdminMode) {
            loginModal.classList.add('active');
        } else {
            exitAdminMode();
        }
    });

    // Connexion admin
    document.getElementById('loginBtn').addEventListener('click', handleLogin);
    document.getElementById('adminPassword').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });

    // Boutons admin panel
    document.getElementById('exitAdminBtn').addEventListener('click', exitAdminMode);
    document.getElementById('saveBtn').addEventListener('click', saveData);
    document.getElementById('colorSettingsBtn').addEventListener('click', () => {
        colorModal.classList.add('active');
    });
    document.getElementById('addBlockBtn').addEventListener('click', () => {
        addBlockModal.classList.add('active');
    });

    // Appliquer les couleurs
    document.getElementById('applyColors').addEventListener('click', applyColors);

    // Mise à jour de l'aperçu du dégradé en temps réel
    document.getElementById('accentColor')?.addEventListener('input', updateGradientPreview);
    document.getElementById('accentSecondaryColor')?.addEventListener('input', updateGradientPreview);

    // Gestion des liens
    document.getElementById('applyLink')?.addEventListener('click', applyLinkToElement);
    document.getElementById('removeLink')?.addEventListener('click', removeLinkFromElement);

    // Paramètres du site
    document.getElementById('siteSettingsBtn')?.addEventListener('click', () => {
        document.getElementById('siteSettingsModal').classList.add('active');
        loadSiteSettings();
    });
    document.getElementById('applySiteSettings')?.addEventListener('click', applySiteSettings);

    // Prévisualisation du favicon
    document.getElementById('faviconUrl')?.addEventListener('input', (e) => {
        const preview = document.getElementById('faviconPreview');
        if (e.target.value) {
            preview.src = e.target.value;
            preview.style.display = 'block';
            preview.onerror = () => preview.style.display = 'none';
        } else {
            preview.style.display = 'none';
        }
    });

    // Toggle thème
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

    // Créer nouveau bloc (carte)
    document.getElementById('createBlockBtn').addEventListener('click', createNewCard);

    // Créer bloc dans carte
    document.getElementById('createInnerBlockBtn').addEventListener('click', createInnerBlock);

    // Fermer les modals
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });

    // Fermer modal en cliquant en dehors
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });

    // Gestion des icônes éditables
    document.addEventListener('click', (e) => {
        if (isAdminMode && e.target.classList.contains('editable-icon')) {
            e.stopPropagation();
            openIconPicker(e.target);
        }
    });

    // Gestion du clic droit pour ajouter un lien (mode admin uniquement)
    document.addEventListener('contextmenu', (e) => {
        if (isAdminMode && (e.target.classList.contains('editable') ||
            e.target.classList.contains('editable-block') ||
            e.target.closest('.editable-block'))) {
            e.preventDefault();
            openLinkModal(e.target.closest('.editable-block') || e.target);
        }
    });

    // Clic sur élément avec lien
    document.addEventListener('click', (e) => {
        const linkedElement = e.target.closest('[data-link-url]');
        if (linkedElement && !isAdminMode) {
            const url = linkedElement.getAttribute('data-link-url');
            const newTab = linkedElement.getAttribute('data-link-new-tab') === 'true';
            if (url) {
                if (newTab) {
                    window.open(url, '_blank');
                } else {
                    window.location.href = url;
                }
            }
        }
    });

    // Google Sign-In
    const googleSignInBtn = document.getElementById('googleSignInBtn');
    if (googleSignInBtn) {
        googleSignInBtn.addEventListener('click', handleGoogleSignIn);
    }
}

// === AUTHENTIFICATION ===

// === FIREBASE AUTHENTICATION ===
function initFirebaseAuth() {
    // Vérifier si Firebase est disponible
    if (typeof firebase === 'undefined' || typeof auth === 'undefined') {
        console.warn('⚠️ Firebase non configuré. Utilisez le fichier firebase-config.js');
        return;
    }

    // Écouter les changements d'état d'authentification
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user;
            console.log('✅ Utilisateur connecté:', user.email);
        } else {
            currentUser = null;
            console.log('🔒 Aucun utilisateur connecté');
        }
    });
}

// Connexion avec Google
async function handleGoogleSignIn() {
    // Vérifier si Firebase est configuré
    if (typeof firebase === 'undefined' || typeof auth === 'undefined') {
        alert('⚠️ Firebase n\'est pas configuré.\n\nVeuillez configurer Firebase dans le fichier firebase-config.js');
        return;
    }

    try {
        // Lancer la popup de connexion Google
        const result = await auth.signInWithPopup(googleProvider);
        const user = result.user;

        console.log('✅ Connexion Google réussie:', user.email);

        // Vérifier si l'email est autorisé
        if (typeof AUTHORIZED_EMAIL !== 'undefined' && user.email === AUTHORIZED_EMAIL) {
            currentUser = user;
            enterAdminMode();
            loginModal.classList.remove('active');

            // Afficher un message de bienvenue
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 100px;
                right: 20px;
                background: linear-gradient(135deg, #51cf66 0%, #37b24d 100%);
                color: white;
                padding: 16px 24px;
                border-radius: 12px;
                z-index: 9999;
                box-shadow: 0 4px 16px rgba(0,0,0,0.3);
                font-weight: 500;
            `;
            notification.textContent = `✓ Bienvenue ${user.displayName || user.email} !`;
            document.body.appendChild(notification);

            setTimeout(() => {
                notification.remove();
            }, 3000);
        } else {
            // Email non autorisé
            await auth.signOut();
            alert(`❌ Accès refusé\n\nL'email ${user.email} n'est pas autorisé.\nSeul ${AUTHORIZED_EMAIL} peut accéder au mode admin.`);
        }
    } catch (error) {
        console.error('❌ Erreur lors de la connexion Google:', error);

        if (error.code === 'auth/popup-closed-by-user') {
            console.log('Popup fermée par l\'utilisateur');
        } else if (error.code === 'auth/cancelled-popup-request') {
            console.log('Requête de popup annulée');
        } else {
            alert(`Erreur de connexion: ${error.message}`);
        }
    }
}

// Déconnexion Firebase
async function handleFirebaseSignOut() {
    if (typeof auth !== 'undefined' && currentUser) {
        try {
            await auth.signOut();
            currentUser = null;
            console.log('✅ Déconnexion réussie');
        } catch (error) {
            console.error('❌ Erreur lors de la déconnexion:', error);
        }
    }
}

// === AUTHENTIFICATION PAR MOT DE PASSE (FALLBACK) ===
function handleLogin() {
    const password = document.getElementById('adminPassword').value;
    if (password === ADMIN_PASSWORD) {
        enterAdminMode();
        loginModal.classList.remove('active');
        document.getElementById('adminPassword').value = '';
    } else {
        alert('Mot de passe incorrect !');
    }
}

function enterAdminMode() {
    isAdminMode = true;
    document.body.classList.add('admin-mode');
    adminPanel.classList.add('active');
    cvContent.classList.add('admin-active');
    adminToggle.innerHTML = '<i class="fas fa-lock-open"></i> Mode Normal';

    // Activer l'édition
    document.querySelectorAll('.editable').forEach(el => {
        el.setAttribute('contenteditable', 'true');
        el.addEventListener('blur', saveOnEdit);
    });

    addCardControls();
    enableDragAndDrop();
}

function exitAdminMode() {
    isAdminMode = false;
    document.body.classList.remove('admin-mode');
    adminPanel.classList.remove('active');
    cvContent.classList.remove('admin-active');
    adminToggle.innerHTML = '<i class="fas fa-lock"></i> Mode Admin';

    // Désactiver l'édition
    document.querySelectorAll('.editable').forEach(el => {
        el.setAttribute('contenteditable', 'false');
        el.removeEventListener('blur', saveOnEdit);
    });

    removeCardControls();
    disableDragAndDrop();

    // Déconnecter Firebase si connecté
    handleFirebaseSignOut();
}

// === GESTION DES COULEURS ===
function applyColors() {
    const accentColor = document.getElementById('accentColor').value;
    const accentSecondaryColor = document.getElementById('accentSecondaryColor').value;
    const bgColor = document.getElementById('bgColor').value;
    const surfaceColor = document.getElementById('surfaceColor').value;
    const textColor = document.getElementById('textColor').value;

    // Appliquer les couleurs
    document.documentElement.style.setProperty('--accent-glow', accentColor);
    document.documentElement.style.setProperty('--accent-metal', accentSecondaryColor);
    document.documentElement.style.setProperty('--bg-dark', bgColor);
    document.documentElement.style.setProperty('--bg-surface', surfaceColor);
    document.documentElement.style.setProperty('--metal-secondary', textColor);

    // Mettre à jour le dégradé
    const gradient = `linear-gradient(135deg, ${accentSecondaryColor} 0%, ${accentColor} 100%)`;
    document.documentElement.style.setProperty('--gradient-accent', gradient);

    colorModal.classList.remove('active');

    const colors = { accentColor, accentSecondaryColor, bgColor, surfaceColor, textColor };
    localStorage.setItem('cvColors', JSON.stringify(colors));
}

// Mettre à jour l'aperçu du dégradé
function updateGradientPreview() {
    const accentColor = document.getElementById('accentColor').value;
    const accentSecondaryColor = document.getElementById('accentSecondaryColor').value;
    const preview = document.getElementById('gradientPreview');

    if (preview) {
        preview.style.background = `linear-gradient(135deg, ${accentSecondaryColor} 0%, ${accentColor} 100%)`;
    }
}

// === GESTION DES LIENS ===
let currentLinkElement = null;

function openLinkModal(element) {
    currentLinkElement = element;
    const linkModal = document.getElementById('linkModal');
    const linkUrlInput = document.getElementById('linkUrl');
    const linkNewTabCheckbox = document.getElementById('linkNewTab');

    // Pré-remplir avec les valeurs existantes si le lien existe déjà
    const existingUrl = element.getAttribute('data-link-url');
    const existingNewTab = element.getAttribute('data-link-new-tab') === 'true';

    linkUrlInput.value = existingUrl || '';
    linkNewTabCheckbox.checked = existingNewTab !== false;

    linkModal.classList.add('active');
}

function applyLinkToElement() {
    if (!currentLinkElement) return;

    const url = document.getElementById('linkUrl').value.trim();
    const newTab = document.getElementById('linkNewTab').checked;

    if (url) {
        currentLinkElement.setAttribute('data-link-url', url);
        currentLinkElement.setAttribute('data-link-new-tab', newTab);
        currentLinkElement.style.cursor = 'pointer';

        // Notification de succès
        showNotification('✓ Lien ajouté avec succès !', 'success');
    } else {
        showNotification('⚠ Veuillez entrer une URL valide', 'warning');
        return;
    }

    document.getElementById('linkModal').classList.remove('active');
    currentLinkElement = null;
}

function removeLinkFromElement() {
    if (!currentLinkElement) return;

    currentLinkElement.removeAttribute('data-link-url');
    currentLinkElement.removeAttribute('data-link-new-tab');
    currentLinkElement.style.cursor = '';

    showNotification('✓ Lien supprimé', 'success');

    document.getElementById('linkModal').classList.remove('active');
    currentLinkElement = null;
}

// Fonction utilitaire pour afficher des notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #51cf66 0%, #37b24d 100%)' :
                      type === 'warning' ? 'linear-gradient(135deg, #ffd43b 0%, #fab005 100%)' :
                      'linear-gradient(135deg, #4a9eff 0%, #6b8cce 100%)'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        z-index: 9999;
        box-shadow: 0 4px 16px rgba(0,0,0,0.3);
        font-weight: 500;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// === GESTION DES PARAMÈTRES DU SITE ===
function loadSiteSettings() {
    const settings = JSON.parse(localStorage.getItem('siteSettings') || '{}');

    // Charger les valeurs sauvegardées
    document.getElementById('siteTitle').value = settings.title || 'Mon CV - Portfolio';
    document.getElementById('siteDescription').value = settings.description || '';
    document.getElementById('siteKeywords').value = settings.keywords || '';
    document.getElementById('faviconUrl').value = settings.favicon || '';
    document.getElementById('enableThemeToggle').checked = settings.enableThemeToggle || false;
    document.getElementById('defaultTheme').value = settings.defaultTheme || 'dark';
    document.getElementById('fontFamily').value = settings.fontFamily || 'Inter';

    // Prévisualiser le favicon si présent
    if (settings.favicon) {
        const preview = document.getElementById('faviconPreview');
        preview.src = settings.favicon;
        preview.style.display = 'block';
    }
}

function applySiteSettings() {
    const settings = {
        title: document.getElementById('siteTitle').value,
        description: document.getElementById('siteDescription').value,
        keywords: document.getElementById('siteKeywords').value,
        favicon: document.getElementById('faviconUrl').value,
        enableThemeToggle: document.getElementById('enableThemeToggle').checked,
        defaultTheme: document.getElementById('defaultTheme').value,
        fontFamily: document.getElementById('fontFamily').value
    };

    // Sauvegarder dans localStorage
    localStorage.setItem('siteSettings', JSON.stringify(settings));

    // Appliquer le titre
    document.title = settings.title || 'Mon CV - Portfolio';

    // Appliquer/créer les meta tags
    updateMetaTag('description', settings.description);
    updateMetaTag('keywords', settings.keywords);

    // Appliquer le favicon
    updateFavicon(settings.favicon);

    // Appliquer la police
    document.body.style.fontFamily = `'${settings.fontFamily}', -apple-system, BlinkMacSystemFont, sans-serif`;

    // Charger la police depuis Google Fonts si nécessaire
    if (settings.fontFamily !== 'Inter') {
        loadGoogleFont(settings.fontFamily);
    }

    // Activer/désactiver le bouton de thème
    const themeToggle = document.getElementById('themeToggle');
    if (settings.enableThemeToggle) {
        themeToggle.style.display = 'flex';
    } else {
        themeToggle.style.display = 'none';
    }

    // Appliquer le thème par défaut
    if (settings.defaultTheme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }

    // Fermer le modal
    document.getElementById('siteSettingsModal').classList.remove('active');

    showNotification('✓ Paramètres appliqués avec succès !', 'success');
}

function updateMetaTag(name, content) {
    let meta = document.querySelector(`meta[name="${name}"]`);
    if (!meta && content) {
        meta = document.createElement('meta');
        meta.name = name;
        document.head.appendChild(meta);
    }
    if (meta && content) {
        meta.content = content;
    }
}

function updateFavicon(url) {
    if (!url) return;

    // Supprimer les anciens favicons
    document.querySelectorAll('link[rel*="icon"]').forEach(link => link.remove());

    // Ajouter le nouveau favicon
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = url;
    document.head.appendChild(link);
}

function loadGoogleFont(fontName) {
    // Vérifier si la police n'est pas déjà chargée
    const existingLink = document.querySelector(`link[href*="${fontName.replace(' ', '+')}"]`);
    if (existingLink) return;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(' ', '+')}:wght@300;400;500;600;700&display=swap`;
    document.head.appendChild(link);
}

// === GESTION DU THÈME CLAIR/SOMBRE ===
function toggleTheme() {
    const body = document.body;
    const themeToggle = document.getElementById('themeToggle');
    const icon = themeToggle.querySelector('i');

    body.classList.toggle('light-theme');

    // Changer l'icône
    if (body.classList.contains('light-theme')) {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }

    // Sauvegarder la préférence
    localStorage.setItem('userThemePreference', body.classList.contains('light-theme') ? 'light' : 'dark');
}

// === GESTION DES ICÔNES ===
function openIconPicker(iconElement) {
    currentEditingIcon = iconElement;

    let picker = document.querySelector('.icon-picker');
    if (!picker) {
        picker = createIconPicker();
        document.body.appendChild(picker);
    }

    picker.classList.add('active');
}

function createIconPicker() {
    const picker = document.createElement('div');
    picker.className = 'icon-picker';

    const icons = [
        'fas fa-user', 'fas fa-briefcase', 'fas fa-code', 'fas fa-envelope',
        'fas fa-phone', 'fas fa-map-marker-alt', 'fas fa-graduation-cap',
        'fas fa-trophy', 'fas fa-star', 'fas fa-heart', 'fas fa-home',
        'fab fa-linkedin', 'fab fa-github', 'fab fa-twitter', 'fab fa-facebook',
        'fab fa-instagram', 'fab fa-js', 'fab fa-react', 'fab fa-node',
        'fab fa-python', 'fab fa-java', 'fab fa-html5', 'fab fa-css3',
        'fas fa-database', 'fab fa-git-alt', 'fab fa-docker', 'fab fa-aws',
        'fas fa-laptop-code', 'fas fa-mobile-alt', 'fas fa-palette',
        'fas fa-camera', 'fas fa-music', 'fas fa-film', 'fas fa-book',
        'fas fa-lightbulb', 'fas fa-rocket', 'fas fa-globe', 'fas fa-chart-line',
        'fas fa-cog', 'fas fa-pencil-alt', 'fas fa-file-alt', 'fas fa-address-book'
    ];

    picker.innerHTML = `
        <h3>Choisir une icône</h3>
        <input type="text" placeholder="Classe d'icône (ex: fas fa-star)" id="iconSearch">
        <div class="icon-grid"></div>
        <button class="btn-danger" onclick="closeIconPicker()">Fermer</button>
    `;

    const grid = picker.querySelector('.icon-grid');
    icons.forEach(iconClass => {
        const iconOption = document.createElement('div');
        iconOption.className = 'icon-option';
        iconOption.innerHTML = `<i class="${iconClass}"></i>`;
        iconOption.onclick = () => selectIcon(iconClass);
        grid.appendChild(iconOption);
    });

    picker.querySelector('#iconSearch').addEventListener('input', (e) => {
        const customClass = e.target.value.trim();
        if (customClass && customClass.length > 3) {
            grid.innerHTML = '';
            const iconOption = document.createElement('div');
            iconOption.className = 'icon-option';
            iconOption.innerHTML = `<i class="${customClass}"></i>`;
            iconOption.onclick = () => selectIcon(customClass);
            grid.appendChild(iconOption);
        } else if (!customClass) {
            grid.innerHTML = '';
            icons.forEach(iconClass => {
                const iconOption = document.createElement('div');
                iconOption.className = 'icon-option';
                iconOption.innerHTML = `<i class="${iconClass}"></i>`;
                iconOption.onclick = () => selectIcon(iconClass);
                grid.appendChild(iconOption);
            });
        }
    });

    return picker;
}

function selectIcon(iconClass) {
    if (currentEditingIcon) {
        currentEditingIcon.className = iconClass + ' editable-icon';
        currentEditingIcon.setAttribute('data-icon', iconClass);
        closeIconPicker();
    }
}

function closeIconPicker() {
    const picker = document.querySelector('.icon-picker');
    if (picker) {
        picker.classList.remove('active');
    }
    currentEditingIcon = null;
}

// === GESTION DES CARTES ===
function addCardControls() {
    if (!isAdminMode) return;

    document.querySelectorAll('.card-wrapper').forEach(wrapper => {
        if (!wrapper.querySelector('.card-controls')) {
            const controls = document.createElement('div');
            controls.className = 'card-controls';
            const cardId = wrapper.querySelector('.card').dataset.blockId;
            controls.innerHTML = `
                <button class="btn-icon move" title="Déplacer" data-card-id="${cardId}">
                    <i class="fas fa-arrows-alt"></i>
                </button>
                <button class="btn-icon resize" title="Redimensionner" onclick="toggleResizeMenu('${cardId}')">
                    <i class="fas fa-expand-alt"></i>
                </button>
                <button class="btn-icon add-inner" title="Ajouter un élément" onclick="openAddInnerBlock('${cardId}')">
                    <i class="fas fa-plus"></i>
                </button>
                <button class="btn-icon btn-danger" title="Supprimer" onclick="deleteCard('${cardId}')">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            wrapper.appendChild(controls);

            // Menu de redimensionnement
            const resizeMenu = document.createElement('div');
            resizeMenu.className = 'resize-menu';
            resizeMenu.id = `resize-menu-${cardId}`;
            resizeMenu.innerHTML = `
                <button class="resize-option" onclick="resizeCard('${cardId}', 'full')">Pleine largeur</button>
                <button class="resize-option" onclick="resizeCard('${cardId}', 'half')">1/2</button>
                <button class="resize-option" onclick="resizeCard('${cardId}', 'third')">1/3</button>
                <button class="resize-option" onclick="resizeCard('${cardId}', 'two-thirds')">2/3</button>
                <button class="resize-option" onclick="resizeCard('${cardId}', 'quarter')">1/4</button>
            `;
            wrapper.appendChild(resizeMenu);
        }
    });

    // Ajouter contrôles aux inner blocks
    document.querySelectorAll('.inner-block').forEach(block => {
        if (!block.querySelector('.block-controls')) {
            const controls = document.createElement('div');
            controls.className = 'block-controls';
            controls.innerHTML = `
                <button class="btn-delete" onclick="deleteInnerBlock('${block.dataset.blockId}')">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            block.appendChild(controls);
        }
    });
}

function removeCardControls() {
    document.querySelectorAll('.card-controls, .resize-menu, .block-controls').forEach(controls => {
        controls.remove();
    });
}

function deleteCard(cardId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette carte ?')) {
        const card = document.querySelector(`[data-block-id="${cardId}"]`);
        if (card) {
            const wrapper = card.closest('.card-wrapper');
            if (wrapper) {
                wrapper.remove();
            }
        }
    }
}

function deleteInnerBlock(blockId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet élément ?')) {
        const block = document.querySelector(`[data-block-id="${blockId}"]`);
        if (block) {
            block.remove();
        }
    }
}

function toggleResizeMenu(cardId) {
    const menu = document.getElementById(`resize-menu-${cardId}`);
    // Fermer tous les autres menus
    document.querySelectorAll('.resize-menu').forEach(m => {
        if (m.id !== `resize-menu-${cardId}`) {
            m.classList.remove('active');
        }
    });
    menu.classList.toggle('active');
}

function resizeCard(cardId, size) {
    const card = document.querySelector(`[data-block-id="${cardId}"]`);
    if (card) {
        const wrapper = card.closest('.card-wrapper');
        if (wrapper) {
            wrapper.setAttribute('data-width', size);
        }
    }
    // Fermer le menu
    const menu = document.getElementById(`resize-menu-${cardId}`);
    menu.classList.remove('active');
}

function openAddInnerBlock(cardId) {
    currentCard = cardId;
    addInnerBlockModal.classList.add('active');
}

// === CRÉATION DE CARTES ===
function createNewCard() {
    const blockType = document.getElementById('blockType').value;
    const blockId = 'card-' + (blockIdCounter++);

    let cardHTML = '';

    switch(blockType) {
        case 'text':
            cardHTML = `
                <div class="card-wrapper" data-width="full" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-file-alt editable-icon" data-icon="fas fa-file-alt"></i> Nouvelle Section
                        </h2>
                        <div class="card-content">
                            <p class="editable" contenteditable="${isAdminMode}" data-field="description">
                                Votre contenu ici...
                            </p>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'experience':
            cardHTML = `
                <div class="card-wrapper" data-width="half" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-briefcase editable-icon" data-icon="fas fa-briefcase"></i> Expériences
                        </h2>
                        <div class="card-content">
                            <div class="experience-item editable-block inner-block" data-block-id="${blockId}-1">
                                <h3 class="editable" contenteditable="${isAdminMode}" data-field="job-title">Nouveau Poste</h3>
                                <p class="company editable" contenteditable="${isAdminMode}" data-field="company">Entreprise - Dates</p>
                                <p class="editable" contenteditable="${isAdminMode}" data-field="description">
                                    Description...
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'skill':
            cardHTML = `
                <div class="card-wrapper" data-width="half" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-code editable-icon" data-icon="fas fa-code"></i> Compétences
                        </h2>
                        <div class="card-content">
                            <div class="skills-grid">
                                <div class="skill-item editable-block inner-block" data-block-id="${blockId}-1">
                                    <i class="fas fa-star editable-icon" data-icon="fas fa-star"></i>
                                    <span class="editable" contenteditable="${isAdminMode}" data-field="skill-name">Compétence</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'contact':
            cardHTML = `
                <div class="card-wrapper" data-width="full" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-envelope editable-icon" data-icon="fas fa-envelope"></i> Contact
                        </h2>
                        <div class="card-content">
                            <div class="contact-info">
                                <p class="editable" contenteditable="${isAdminMode}" data-field="info">
                                    <i class="fas fa-info editable-icon" data-icon="fas fa-info"></i> Information
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'map':
            cardHTML = `
                <div class="card-wrapper" data-width="full" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-map-marker-alt editable-icon" data-icon="fas fa-map-marker-alt"></i> Localisation
                        </h2>
                        <div class="card-content">
                            <div class="map-container">
                                <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.9916256937586!2d2.2922926156742895!3d48.85837007928746!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66e2964e34e2d%3A0x8ddca9ee380ef7e0!2sTour%20Eiffel!5e0!3m2!1sfr!2sfr!4v1234567890" allowfullscreen="" loading="lazy"></iframe>
                            </div>
                            <div class="map-address editable" contenteditable="${isAdminMode}" data-field="address">
                                <i class="fas fa-map-pin"></i>
                                <span>Champ de Mars, 5 Av. Anatole France, 75007 Paris, France</span>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'contact-form':
            cardHTML = `
                <div class="card-wrapper" data-width="two-thirds" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-paper-plane editable-icon" data-icon="fas fa-paper-plane"></i> Me contacter
                        </h2>
                        <div class="card-content">
                            <form class="contact-form" onsubmit="handleContactForm(event, '${blockId}')">
                                <div class="form-group">
                                    <label class="editable" contenteditable="${isAdminMode}" data-field="label-name">Nom</label>
                                    <input type="text" name="name" placeholder="Votre nom" required>
                                </div>
                                <div class="form-group">
                                    <label class="editable" contenteditable="${isAdminMode}" data-field="label-email">Email</label>
                                    <input type="email" name="email" placeholder="votre@email.com" required>
                                </div>
                                <div class="form-group">
                                    <label class="editable" contenteditable="${isAdminMode}" data-field="label-message">Message</label>
                                    <textarea name="message" placeholder="Votre message..." required></textarea>
                                </div>
                                <button type="submit" class="form-submit">
                                    <i class="fas fa-send"></i> Envoyer
                                </button>
                            </form>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'gallery':
            cardHTML = `
                <div class="card-wrapper" data-width="full" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-images editable-icon" data-icon="fas fa-images"></i> Galerie
                        </h2>
                        <div class="card-content">
                            <div class="image-gallery">
                                <div class="gallery-item inner-block" data-block-id="${blockId}-1">
                                    <img src="https://via.placeholder.com/400" alt="Image 1">
                                </div>
                                <div class="gallery-item inner-block" data-block-id="${blockId}-2">
                                    <img src="https://via.placeholder.com/400/4a9eff" alt="Image 2">
                                </div>
                                <div class="gallery-item inner-block" data-block-id="${blockId}-3">
                                    <img src="https://via.placeholder.com/400/6b8cce" alt="Image 3">
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'timeline':
            cardHTML = `
                <div class="card-wrapper" data-width="two-thirds" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-history editable-icon" data-icon="fas fa-history"></i> Parcours
                        </h2>
                        <div class="card-content">
                            <div class="timeline">
                                <div class="timeline-item inner-block editable-block" data-block-id="${blockId}-1">
                                    <div class="timeline-date editable" contenteditable="${isAdminMode}" data-field="date">2024</div>
                                    <div class="timeline-title editable" contenteditable="${isAdminMode}" data-field="title">Événement important</div>
                                    <div class="timeline-description editable" contenteditable="${isAdminMode}" data-field="description">Description de l'événement...</div>
                                </div>
                                <div class="timeline-item inner-block editable-block" data-block-id="${blockId}-2">
                                    <div class="timeline-date editable" contenteditable="${isAdminMode}" data-field="date">2023</div>
                                    <div class="timeline-title editable" contenteditable="${isAdminMode}" data-field="title">Autre événement</div>
                                    <div class="timeline-description editable" contenteditable="${isAdminMode}" data-field="description">Description...</div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'progress':
            cardHTML = `
                <div class="card-wrapper" data-width="half" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-chart-bar editable-icon" data-icon="fas fa-chart-bar"></i> Compétences
                        </h2>
                        <div class="card-content">
                            <div class="progress-bars">
                                <div class="progress-item inner-block" data-block-id="${blockId}-1">
                                    <div class="progress-header">
                                        <span class="progress-label editable" contenteditable="${isAdminMode}" data-field="skill">JavaScript</span>
                                        <span class="progress-percentage editable" contenteditable="${isAdminMode}" data-field="percentage">90%</span>
                                    </div>
                                    <div class="progress-bar-container">
                                        <div class="progress-bar-fill" style="width: 90%"></div>
                                    </div>
                                </div>
                                <div class="progress-item inner-block" data-block-id="${blockId}-2">
                                    <div class="progress-header">
                                        <span class="progress-label editable" contenteditable="${isAdminMode}" data-field="skill">React</span>
                                        <span class="progress-percentage editable" contenteditable="${isAdminMode}" data-field="percentage">85%</span>
                                    </div>
                                    <div class="progress-bar-container">
                                        <div class="progress-bar-fill" style="width: 85%"></div>
                                    </div>
                                </div>
                                <div class="progress-item inner-block" data-block-id="${blockId}-3">
                                    <div class="progress-header">
                                        <span class="progress-label editable" contenteditable="${isAdminMode}" data-field="skill">Node.js</span>
                                        <span class="progress-percentage editable" contenteditable="${isAdminMode}" data-field="percentage">80%</span>
                                    </div>
                                    <div class="progress-bar-container">
                                        <div class="progress-bar-fill" style="width: 80%"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'quote':
            cardHTML = `
                <div class="card-wrapper" data-width="full" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-quote-left editable-icon" data-icon="fas fa-quote-left"></i> Témoignage
                        </h2>
                        <div class="card-content">
                            <div class="quote-block">
                                <div class="quote-text editable" contenteditable="${isAdminMode}" data-field="quote">
                                    Un excellent professionnel avec qui j'ai eu le plaisir de travailler. Son expertise et sa créativité sont remarquables.
                                </div>
                                <div class="quote-author">
                                    <div class="quote-author-avatar">
                                        <img src="https://via.placeholder.com/100" alt="Avatar">
                                    </div>
                                    <div class="quote-author-info">
                                        <div class="quote-author-name editable" contenteditable="${isAdminMode}" data-field="author">Jean Dupont</div>
                                        <div class="quote-author-title editable" contenteditable="${isAdminMode}" data-field="title">CEO, TechCorp</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;

        case 'social':
            cardHTML = `
                <div class="card-wrapper" data-width="full" draggable="false">
                    <section class="cv-section editable-block card" data-block-id="${blockId}">
                        <h2 class="editable" contenteditable="${isAdminMode}" data-field="section-title">
                            <i class="fas fa-share-alt editable-icon" data-icon="fas fa-share-alt"></i> Réseaux sociaux
                        </h2>
                        <div class="card-content">
                            <div class="social-grid">
                                <a href="#" class="social-link-item inner-block editable-link" data-block-id="${blockId}-1" data-field="linkedin">
                                    <i class="fab fa-linkedin editable-icon" data-icon="fab fa-linkedin"></i>
                                    <span class="social-link-name editable" contenteditable="${isAdminMode}" data-field="name">LinkedIn</span>
                                </a>
                                <a href="#" class="social-link-item inner-block editable-link" data-block-id="${blockId}-2" data-field="github">
                                    <i class="fab fa-github editable-icon" data-icon="fab fa-github"></i>
                                    <span class="social-link-name editable" contenteditable="${isAdminMode}" data-field="name">GitHub</span>
                                </a>
                                <a href="#" class="social-link-item inner-block editable-link" data-block-id="${blockId}-3" data-field="twitter">
                                    <i class="fab fa-twitter editable-icon" data-icon="fab fa-twitter"></i>
                                    <span class="social-link-name editable" contenteditable="${isAdminMode}" data-field="name">Twitter</span>
                                </a>
                                <a href="#" class="social-link-item inner-block editable-link" data-block-id="${blockId}-4" data-field="instagram">
                                    <i class="fab fa-instagram editable-icon" data-icon="fab fa-instagram"></i>
                                    <span class="social-link-name editable" contenteditable="${isAdminMode}" data-field="name">Instagram</span>
                                </a>
                            </div>
                        </div>
                    </section>
                </div>
            `;
            break;
    }

    cvContent.insertAdjacentHTML('beforeend', cardHTML);
    addCardControls();
    enableDragAndDrop();
    addBlockModal.classList.remove('active');
}

// === CRÉATION DE BLOCS DANS CARTES ===
function createInnerBlock() {
    if (!currentCard) return;

    const blockType = document.getElementById('innerBlockType').value;
    const blockId = `inner-${currentCard}-${blockIdCounter++}`;
    const card = document.querySelector(`[data-block-id="${currentCard}"]`);

    if (!card) return;

    let cardContent = card.querySelector('.card-content');
    if (!cardContent) {
        cardContent = document.createElement('div');
        cardContent.className = 'card-content';
        card.appendChild(cardContent);
    }

    let blockHTML = '';

    switch(blockType) {
        case 'text':
            blockHTML = `
                <p class="editable inner-block" contenteditable="${isAdminMode}" data-field="text" data-block-id="${blockId}">
                    Nouveau paragraphe...
                </p>
            `;
            break;

        case 'list':
            blockHTML = `
                <ul class="inner-block" data-block-id="${blockId}">
                    <li class="editable" contenteditable="${isAdminMode}">Élément 1</li>
                    <li class="editable" contenteditable="${isAdminMode}">Élément 2</li>
                    <li class="editable" contenteditable="${isAdminMode}">Élément 3</li>
                </ul>
            `;
            break;

        case 'experience':
            blockHTML = `
                <div class="experience-item editable-block inner-block" data-block-id="${blockId}">
                    <h3 class="editable" contenteditable="${isAdminMode}" data-field="job-title">Poste</h3>
                    <p class="company editable" contenteditable="${isAdminMode}" data-field="company">Entreprise - Dates</p>
                    <p class="editable" contenteditable="${isAdminMode}" data-field="description">
                        Description...
                    </p>
                </div>
            `;
            break;

        case 'skill':
            const skillsGrid = cardContent.querySelector('.skills-grid');
            if (skillsGrid) {
                blockHTML = `
                    <div class="skill-item editable-block inner-block" data-block-id="${blockId}">
                        <i class="fas fa-star editable-icon" data-icon="fas fa-star"></i>
                        <span class="editable" contenteditable="${isAdminMode}" data-field="skill-name">Compétence</span>
                    </div>
                `;
                skillsGrid.insertAdjacentHTML('beforeend', blockHTML);
                addCardControls();
                addInnerBlockModal.classList.remove('active');
                currentCard = null;
                return;
            }
            break;
    }

    cardContent.insertAdjacentHTML('beforeend', blockHTML);
    addCardControls();
    addInnerBlockModal.classList.remove('active');
    currentCard = null;
}

// === DRAG & DROP ===
let isDraggingCard = false;
let dragStartX = 0;
let dragStartY = 0;

function enableDragAndDrop() {
    const wrappers = document.querySelectorAll('.card-wrapper');

    wrappers.forEach(wrapper => {
        // D'abord ajouter les poignées de redimensionnement
        addResizeHandles(wrapper);

        // Ensuite ajouter le drag sur toute la carte (sauf zones spéciales)
        // On attache l'événement à la carte, pas au wrapper, pour que les resize handles
        // (qui sont enfants du wrapper) aient la priorité
        const card = wrapper.querySelector('.card');
        if (card) {
            // Utiliser capture: false (par défaut) pour que les resize handles captent d'abord
            card.addEventListener('mousedown', (e) => handleCardMouseDown(e, wrapper), false);
        }
    });

    // Événements pour les inner blocks
    document.querySelectorAll('.inner-block').forEach(block => {
        block.setAttribute('draggable', 'true');
        block.addEventListener('dragstart', handleInnerBlockDragStart);
        block.addEventListener('dragover', handleInnerBlockDragOver);
        block.addEventListener('drop', handleInnerBlockDrop);
        block.addEventListener('dragend', handleInnerBlockDragEnd);
    });
}

// Gérer le mousedown sur la carte
function handleCardMouseDown(e, wrapper) {
    // IMPORTANT: Ne JAMAIS démarrer le drag sur les zones de resize
    if (e.target.classList.contains('resize-handle')) return;
    if (e.target.closest('.resize-handle')) return;

    // Ne pas démarrer le drag si on clique sur des zones interactives
    if (e.target.closest('.editable[contenteditable="true"]')) return;
    if (e.target.closest('.card-controls')) return;
    if (e.target.closest('.block-controls')) return;
    if (e.target.closest('.editable-icon')) return;
    if (e.target.closest('button')) return;
    if (e.target.closest('input')) return;
    if (e.target.closest('select')) return;
    if (e.target.closest('a')) return;

    // Attendre un peu pour voir si c'est un click ou un drag
    const startX = e.clientX;
    const startY = e.clientY;
    const dragThreshold = 10; // pixels - augmenté pour éviter conflits

    let isDragging = false;

    const mouseMoveHandler = (moveEvent) => {
        const deltaX = Math.abs(moveEvent.clientX - startX);
        const deltaY = Math.abs(moveEvent.clientY - startY);

        if (!isDragging && (deltaX > dragThreshold || deltaY > dragThreshold)) {
            // C'est un drag
            isDragging = true;
            document.removeEventListener('mousemove', mouseMoveHandler);
            document.removeEventListener('mouseup', mouseUpHandler);
            startDragCard(e, wrapper);
        }
    };

    const mouseUpHandler = () => {
        // C'était juste un click
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
    };

    document.addEventListener('mousemove', mouseMoveHandler);
    document.addEventListener('mouseup', mouseUpHandler);
}

function disableDragAndDrop() {
    // Nettoyer tous les événements
    document.querySelectorAll('.resize-handle').forEach(handle => handle.remove());

    document.querySelectorAll('.inner-block').forEach(block => {
        block.setAttribute('draggable', 'false');
        block.removeEventListener('dragstart', handleInnerBlockDragStart);
        block.removeEventListener('dragover', handleInnerBlockDragOver);
        block.removeEventListener('drop', handleInnerBlockDrop);
        block.removeEventListener('dragend', handleInnerBlockDragEnd);
    });
}

// === DRAG DES CARTES ===
let dragPlaceholder = null;

function startDragCard(e, wrapper) {
    e.preventDefault();
    isDraggingCard = true;
    draggedElement = wrapper;
    dragStartX = e.clientX;
    dragStartY = e.clientY;

    wrapper.classList.add('dragging');

    // Créer un placeholder
    dragPlaceholder = document.createElement('div');
    dragPlaceholder.className = 'drag-placeholder';
    dragPlaceholder.style.gridColumn = wrapper.style.gridColumn || getComputedStyle(wrapper).gridColumn;
    wrapper.parentNode.insertBefore(dragPlaceholder, wrapper);

    // Créer un ghost element
    const ghost = wrapper.cloneNode(true);
    const rect = wrapper.getBoundingClientRect();
    ghost.style.position = 'fixed';
    ghost.style.left = rect.left + 'px';
    ghost.style.top = rect.top + 'px';
    ghost.style.width = rect.width + 'px';
    ghost.style.opacity = '0.8';
    ghost.style.pointerEvents = 'none';
    ghost.style.zIndex = '10000';
    ghost.id = 'drag-ghost';
    document.body.appendChild(ghost);

    document.addEventListener('mousemove', dragCardMove);
    document.addEventListener('mouseup', endDragCard);
    document.body.style.userSelect = 'none';
}

function dragCardMove(e) {
    if (!isDraggingCard) return;

    const ghost = document.getElementById('drag-ghost');
    if (ghost) {
        ghost.style.left = e.clientX - 50 + 'px';
        ghost.style.top = e.clientY - 20 + 'px';
    }

    // Trouver la meilleure position pour insérer
    const allWrappers = Array.from(document.querySelectorAll('.card-wrapper:not(.dragging)'));
    let bestPosition = null;
    let bestDistance = Infinity;
    let insertBefore = true;

    allWrappers.forEach(wrapper => {
        const rect = wrapper.getBoundingClientRect();

        // Distance au bord supérieur
        const distanceTop = Math.abs(e.clientY - rect.top);
        // Distance au bord inférieur
        const distanceBottom = Math.abs(e.clientY - rect.bottom);

        // Trouver la position la plus proche
        if (distanceTop < bestDistance) {
            bestDistance = distanceTop;
            bestPosition = wrapper;
            insertBefore = true;
        }

        if (distanceBottom < bestDistance) {
            bestDistance = distanceBottom;
            bestPosition = wrapper;
            insertBefore = false;
        }
    });

    // Mettre à jour le placeholder
    if (bestPosition && dragPlaceholder) {
        const draggedWidth = draggedElement.getAttribute('data-width');
        dragPlaceholder.setAttribute('data-width', draggedWidth);

        if (insertBefore) {
            bestPosition.parentNode.insertBefore(dragPlaceholder, bestPosition);
        } else {
            bestPosition.parentNode.insertBefore(dragPlaceholder, bestPosition.nextSibling);
        }
    } else if (!bestPosition && allWrappers.length === 0 && dragPlaceholder) {
        // Si pas d'autres cartes, mettre au début
        cvContent.appendChild(dragPlaceholder);
    }
}

function endDragCard(e) {
    if (!isDraggingCard) return;

    isDraggingCard = false;

    // Supprimer le ghost
    const ghost = document.getElementById('drag-ghost');
    if (ghost) ghost.remove();

    // Placer l'élément à la position du placeholder
    if (dragPlaceholder && dragPlaceholder.parentNode) {
        dragPlaceholder.parentNode.insertBefore(draggedElement, dragPlaceholder);
        dragPlaceholder.remove();
    }
    dragPlaceholder = null;

    draggedElement.classList.remove('dragging');
    document.querySelectorAll('.card-wrapper').forEach(w => w.classList.remove('drag-over'));

    document.removeEventListener('mousemove', dragCardMove);
    document.removeEventListener('mouseup', endDragCard);
    document.body.style.userSelect = '';
    draggedElement = null;
}

// === DRAG DES INNER BLOCKS ===
let draggedInnerBlock = null;

function handleInnerBlockDragStart(e) {
    draggedInnerBlock = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

function handleInnerBlockDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleInnerBlockDrop(e) {
    e.stopPropagation();
    e.preventDefault();

    if (draggedInnerBlock && draggedInnerBlock !== this) {
        // Vérifier qu'on est dans la même carte
        const thisCard = this.closest('.card');
        const draggedCard = draggedInnerBlock.closest('.card');

        if (thisCard === draggedCard) {
            // Échanger les positions dans la même carte
            const parent = this.parentNode;
            const allBlocks = Array.from(parent.querySelectorAll('.inner-block'));
            const draggedIndex = allBlocks.indexOf(draggedInnerBlock);
            const targetIndex = allBlocks.indexOf(this);

            if (draggedIndex < targetIndex) {
                parent.insertBefore(draggedInnerBlock, this.nextSibling);
            } else {
                parent.insertBefore(draggedInnerBlock, this);
            }
        }
    }

    return false;
}

function handleInnerBlockDragEnd(e) {
    this.classList.remove('dragging');
    document.querySelectorAll('.inner-block').forEach(block => {
        block.classList.remove('drag-over');
    });
    draggedInnerBlock = null;
}

// === REDIMENSIONNEMENT PAR LES BORDS ===
function addResizeHandles(wrapper) {
    // Ne pas ajouter si déjà présentes
    if (wrapper.querySelector('.resize-handle')) return;

    const handles = ['right', 'bottom', 'corner'];
    handles.forEach(position => {
        const handle = document.createElement('div');
        handle.className = `resize-handle resize-${position}`;

        // Ajouter les zones de snap rapide pour les tailles prédéfinies (seulement pour right)
        if (position === 'right') {
            const snapZones = document.createElement('div');
            snapZones.className = 'resize-snap-zones';
            snapZones.innerHTML = `
                <div class="snap-zone" data-size="3" title="1/4"></div>
                <div class="snap-zone" data-size="4" title="1/3"></div>
                <div class="snap-zone" data-size="6" title="1/2"></div>
                <div class="snap-zone" data-size="8" title="2/3"></div>
                <div class="snap-zone" data-size="12" title="Full"></div>
            `;
            handle.appendChild(snapZones);

            // Événements pour les zones de snap
            snapZones.querySelectorAll('.snap-zone').forEach(zone => {
                zone.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const size = parseInt(zone.dataset.size);
                    quickResizeCard(wrapper, size);
                });
            });
        }

        // Événement mousedown sur le handle
        handle.addEventListener('mousedown', (e) => {
            // Ne pas déclencher si on clique sur une snap zone
            if (e.target.classList.contains('snap-zone')) return;

            e.preventDefault();
            e.stopPropagation();
            console.log('Resize mousedown démarré sur', position); // Debug
            startResize(e, wrapper, position);
        });

        wrapper.appendChild(handle);
    });
}

// Redimensionnement rapide vers une taille prédéfinie
function quickResizeCard(wrapper, targetColumns) {
    const SIZE_NAMES = {
        3: 'quarter',
        4: 'third',
        6: 'half',
        8: 'two-thirds',
        12: 'full'
    };

    // Trouver toutes les cartes sur la même ligne
    const allWrappers = getAllCardsOnSameRow(wrapper);
    const currentIndex = allWrappers.indexOf(wrapper);

    if (currentIndex === -1) return;

    const currentColumns = getCurrentColumns(wrapper);
    const delta = targetColumns - currentColumns;

    if (delta === 0) return;

    // Calculer la somme totale des colonnes sur cette ligne
    let totalColumns = allWrappers.reduce((sum, w) => sum + getCurrentColumns(w), 0);

    // Si on agrandit et qu'on dépasse 12, réduire les autres
    if (totalColumns + delta > 12) {
        const excess = (totalColumns + delta) - 12;
        distributeExcess(allWrappers, currentIndex, excess);
    }

    // Appliquer la nouvelle taille
    wrapper.style.gridColumn = `span ${targetColumns}`;
    wrapper.setAttribute('data-width', SIZE_NAMES[targetColumns] || 'half');

    // Animation
    wrapper.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    setTimeout(() => {
        wrapper.style.transition = '';
    }, 300);
}

// Distribuer l'excès sur les autres cartes
function distributeExcess(wrappers, excludeIndex, excess) {
    const SIZE_NAMES = {
        3: 'quarter',
        4: 'third',
        6: 'half',
        8: 'two-thirds',
        12: 'full'
    };

    const otherWrappers = wrappers.filter((_, i) => i !== excludeIndex);
    const excessPerCard = Math.ceil(excess / otherWrappers.length);

    otherWrappers.forEach(w => {
        const current = getCurrentColumns(w);
        const newSize = Math.max(3, current - excessPerCard);
        w.style.gridColumn = `span ${newSize}`;
        w.setAttribute('data-width', SIZE_NAMES[newSize] || 'half');
    });
}

// Obtenir le nombre de colonnes actuel d'une carte
function getCurrentColumns(wrapper) {
    const computedStyle = window.getComputedStyle(wrapper);
    const gridColumn = computedStyle.gridColumn;
    const spanMatch = gridColumn.match(/span (\d+)/);
    return spanMatch ? parseInt(spanMatch[1]) : 6;
}

// Obtenir toutes les cartes sur la même ligne
function getAllCardsOnSameRow(wrapper) {
    const allWrappers = Array.from(cvContent.querySelectorAll('.card-wrapper'));
    const wrapperRect = wrapper.getBoundingClientRect();

    return allWrappers.filter(w => {
        const rect = w.getBoundingClientRect();
        return Math.abs(rect.top - wrapperRect.top) < 50;
    });
}

let isResizing = false;
let resizeStartX = 0;
let resizeStartY = 0;
let resizeStartWidth = 0;
let resizeStartHeight = 0;
let resizeStartAdjacentWidth = 0;
let currentResizeWrapper = null;
let adjacentWrapper = null;
let resizeDirection = null;

let allRowCards = [];
let initialCardWidths = [];

function startResize(e, wrapper, position) {
    console.log('startResize appelé', position); // Debug
    e.preventDefault();
    e.stopPropagation();

    isResizing = true;
    currentResizeWrapper = wrapper;
    resizeStartX = e.clientX;
    resizeStartY = e.clientY;
    resizeDirection = position;

    // Sauvegarder les dimensions initiales
    const rect = wrapper.getBoundingClientRect();
    resizeStartWidth = rect.width;
    console.log('Largeur initiale:', resizeStartWidth); // Debug

    const card = wrapper.querySelector('.card');
    if (card) {
        resizeStartHeight = card.getBoundingClientRect().height;
        console.log('Hauteur initiale:', resizeStartHeight); // Debug
    }

    // Pour le resize horizontal, gérer TOUTES les cartes sur la ligne
    if (position === 'right' || position === 'corner') {
        allRowCards = getAllCardsOnSameRow(wrapper);
        const currentIndex = allRowCards.indexOf(wrapper);
        console.log('Cartes sur la même ligne:', allRowCards.length); // Debug

        // Sauvegarder toutes les largeurs initiales
        initialCardWidths = allRowCards.map(w => ({
            wrapper: w,
            width: w.getBoundingClientRect().width,
            columns: getCurrentColumns(w)
        }));

        // L'adjacent est la carte juste après
        adjacentWrapper = currentIndex < allRowCards.length - 1 ? allRowCards[currentIndex + 1] : null;
        if (adjacentWrapper) {
            const adjacentRect = adjacentWrapper.getBoundingClientRect();
            resizeStartAdjacentWidth = adjacentRect.width;
            console.log('Carte adjacente trouvée, largeur:', resizeStartAdjacentWidth); // Debug
        } else {
            console.log('Pas de carte adjacente'); // Debug
        }
    }

    // Ajouter une classe pour le curseur
    document.body.classList.add('resizing');
    if (position === 'right') {
        document.body.style.cursor = 'col-resize';
    } else if (position === 'bottom') {
        document.body.style.cursor = 'row-resize';
    } else if (position === 'corner') {
        document.body.style.cursor = 'nwse-resize';
    }

    console.log('Événements mousemove et mouseup ajoutés'); // Debug
    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
    document.body.style.userSelect = 'none';
}

function doResize(e) {
    if (!isResizing) {
        console.log('doResize appelé mais isResizing est false'); // Debug
        return;
    }

    const card = currentResizeWrapper.querySelector('.card');
    if (!card) {
        console.log('Card non trouvée dans doResize'); // Debug
        return;
    }

    // Ajouter la classe resizing-active pour l'indicateur visuel
    currentResizeWrapper.classList.add('resizing-active');

    // Resize HORIZONTAL (right ou corner)
    if (resizeDirection === 'right' || resizeDirection === 'corner') {
        const deltaX = e.clientX - resizeStartX;
        const containerWidth = cvContent.getBoundingClientRect().width;
        const gap = 24; // gap de la grille

        if (adjacentWrapper) {
            // Resize avec carte adjacente - redistribuer l'espace
            const totalWidth = resizeStartWidth + resizeStartAdjacentWidth + gap;
            const newWidth = resizeStartWidth + deltaX;
            const newAdjacentWidth = totalWidth - newWidth - gap;

            // Limites minimales et maximales
            const minWidth = containerWidth * 0.15; // ~15% de largeur minimum
            const maxWidth = totalWidth - minWidth - gap;

            if (newWidth >= minWidth && newWidth <= maxWidth &&
                newAdjacentWidth >= minWidth && newAdjacentWidth <= maxWidth) {

                // Appliquer directement la largeur avec grid-column
                const columns = Math.round((newWidth / containerWidth) * 12);
                const adjacentColumns = Math.round((newAdjacentWidth / containerWidth) * 12);

                // S'assurer que la somme ne dépasse pas 12 colonnes
                if (columns + adjacentColumns <= 12 && columns >= 1 && adjacentColumns >= 1) {
                    currentResizeWrapper.style.gridColumn = `span ${columns}`;
                    adjacentWrapper.style.gridColumn = `span ${adjacentColumns}`;

                    // Afficher l'info de taille
                    const percentage = Math.round((columns / 12) * 100);
                    currentResizeWrapper.setAttribute('data-resize-info', `${percentage}% (${columns}/12)`);
                }
            }
        } else {
            // Resize sans carte adjacente - libre
            const newWidth = resizeStartWidth + deltaX;
            const minWidth = containerWidth * 0.15;
            const maxWidth = containerWidth;

            if (newWidth >= minWidth && newWidth <= maxWidth) {
                const columns = Math.round((newWidth / containerWidth) * 12);
                if (columns >= 1 && columns <= 12) {
                    currentResizeWrapper.style.gridColumn = `span ${Math.min(12, Math.max(1, columns))}`;

                    // Afficher l'info de taille
                    const finalColumns = Math.min(12, Math.max(1, columns));
                    const percentage = Math.round((finalColumns / 12) * 100);
                    currentResizeWrapper.setAttribute('data-resize-info', `${percentage}% (${finalColumns}/12)`);
                }
            }
        }
    }

    // Resize VERTICAL (bottom ou corner)
    if (resizeDirection === 'bottom' || resizeDirection === 'corner') {
        const deltaY = e.clientY - resizeStartY;
        const newHeight = resizeStartHeight + deltaY;

        // Minimum 100px, maximum 2000px
        const constrainedHeight = Math.max(100, Math.min(2000, newHeight));
        card.style.minHeight = constrainedHeight + 'px';

        // Afficher l'info de hauteur
        currentResizeWrapper.setAttribute('data-resize-info', `${Math.round(constrainedHeight)}px`);
    }
}

function stopResize() {
    isResizing = false;

    // Nettoyer l'indicateur visuel
    if (currentResizeWrapper) {
        currentResizeWrapper.classList.remove('resizing-active');
        currentResizeWrapper.removeAttribute('data-resize-info');

        // Synchroniser data-width avec grid-column
        const computedStyle = window.getComputedStyle(currentResizeWrapper);
        const gridColumn = computedStyle.gridColumn;

        // Extraire le nombre de colonnes de grid-column (format: "span X" ou "X / span X")
        const spanMatch = gridColumn.match(/span (\d+)/);
        if (spanMatch) {
            const columns = parseInt(spanMatch[1]);
            // Convertir en data-width
            const sizeMap = {
                3: 'quarter',
                4: 'third',
                6: 'half',
                8: 'two-thirds',
                12: 'full'
            };
            // Trouver la taille la plus proche
            const closestSize = Object.keys(sizeMap).reduce((prev, curr) => {
                return Math.abs(curr - columns) < Math.abs(prev - columns) ? curr : prev;
            });
            currentResizeWrapper.setAttribute('data-width', sizeMap[closestSize] || 'half');
        }
    }

    if (adjacentWrapper) {
        const computedStyle = window.getComputedStyle(adjacentWrapper);
        const gridColumn = computedStyle.gridColumn;
        const spanMatch = gridColumn.match(/span (\d+)/);
        if (spanMatch) {
            const columns = parseInt(spanMatch[1]);
            const sizeMap = {
                3: 'quarter',
                4: 'third',
                6: 'half',
                8: 'two-thirds',
                12: 'full'
            };
            const closestSize = Object.keys(sizeMap).reduce((prev, curr) => {
                return Math.abs(curr - columns) < Math.abs(prev - columns) ? curr : prev;
            });
            adjacentWrapper.setAttribute('data-width', sizeMap[closestSize] || 'half');
        }
    }

    currentResizeWrapper = null;
    adjacentWrapper = null;
    resizeDirection = null;
    document.removeEventListener('mousemove', doResize);
    document.removeEventListener('mouseup', stopResize);
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
    document.body.classList.remove('resizing');
}

// Trouver la carte suivante sur la même ligne
function getNextCardOnSameRow(wrapper) {
    const allWrappers = Array.from(cvContent.querySelectorAll('.card-wrapper'));
    const currentIndex = allWrappers.indexOf(wrapper);

    if (currentIndex === -1 || currentIndex === allWrappers.length - 1) {
        return null;
    }

    const nextWrapper = allWrappers[currentIndex + 1];

    // Calculer la position en grille
    const currentRect = wrapper.getBoundingClientRect();
    const nextRect = nextWrapper.getBoundingClientRect();

    // Si la carte suivante est sur la même ligne (même top approximativement)
    if (Math.abs(currentRect.top - nextRect.top) < 50) {
        return nextWrapper;
    }

    return null;
}

// === SAUVEGARDE ET CHARGEMENT ===
function saveOnEdit(e) {
    const data = collectData();
    localStorage.setItem('cvData', JSON.stringify(data));
}

function saveData() {
    const data = collectData();
    localStorage.setItem('cvData', JSON.stringify(data));

    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #27ae60;
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        z-index: 9999;
        box-shadow: 0 3px 10px rgba(0,0,0,0.3);
    `;
    notification.textContent = '✓ Sauvegarde réussie !';
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 2000);
}

function collectData() {
    const data = {
        html: cvContent.innerHTML,
        colors: {
            primary: getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim(),
            secondary: getComputedStyle(document.documentElement).getPropertyValue('--secondary-color').trim(),
            accent: getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim(),
            bg: getComputedStyle(document.documentElement).getPropertyValue('--bg-color').trim()
        }
    };

    return data;
}

function loadSavedData() {
    // Charger les couleurs
    const savedColors = localStorage.getItem('cvColors');
    if (savedColors) {
        const colors = JSON.parse(savedColors);

        // Appliquer les couleurs
        if (colors.accentColor) {
            document.documentElement.style.setProperty('--accent-glow', colors.accentColor);
            document.getElementById('accentColor').value = colors.accentColor;
        }
        if (colors.accentSecondaryColor) {
            document.documentElement.style.setProperty('--accent-metal', colors.accentSecondaryColor);
            document.getElementById('accentSecondaryColor').value = colors.accentSecondaryColor;
        }
        if (colors.bgColor) {
            document.documentElement.style.setProperty('--bg-dark', colors.bgColor);
            document.getElementById('bgColor').value = colors.bgColor;
        }
        if (colors.surfaceColor) {
            document.documentElement.style.setProperty('--bg-surface', colors.surfaceColor);
            document.getElementById('surfaceColor').value = colors.surfaceColor;
        }
        if (colors.textColor) {
            document.documentElement.style.setProperty('--metal-secondary', colors.textColor);
            document.getElementById('textColor').value = colors.textColor;
        }

        // Mettre à jour le dégradé
        if (colors.accentColor && colors.accentSecondaryColor) {
            const gradient = `linear-gradient(135deg, ${colors.accentSecondaryColor} 0%, ${colors.accentColor} 100%)`;
            document.documentElement.style.setProperty('--gradient-accent', gradient);
        }

        // Mettre à jour l'aperçu du dégradé
        updateGradientPreview();
    }

    // Charger le contenu
    const savedData = localStorage.getItem('cvData');
    if (savedData) {
        const data = JSON.parse(savedData);
        if (data.html) {
            cvContent.innerHTML = data.html;
        }
    }

    // Charger les paramètres du site
    const siteSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
    if (Object.keys(siteSettings).length > 0) {
        // Appliquer le titre
        if (siteSettings.title) {
            document.title = siteSettings.title;
        }

        // Appliquer les meta tags
        if (siteSettings.description) {
            updateMetaTag('description', siteSettings.description);
        }
        if (siteSettings.keywords) {
            updateMetaTag('keywords', siteSettings.keywords);
        }

        // Appliquer le favicon
        if (siteSettings.favicon) {
            updateFavicon(siteSettings.favicon);
        }

        // Appliquer la police
        if (siteSettings.fontFamily && siteSettings.fontFamily !== 'Inter') {
            document.body.style.fontFamily = `'${siteSettings.fontFamily}', -apple-system, BlinkMacSystemFont, sans-serif`;
            loadGoogleFont(siteSettings.fontFamily);
        }

        // Afficher/masquer le bouton de thème
        const themeToggle = document.getElementById('themeToggle');
        if (siteSettings.enableThemeToggle) {
            themeToggle.style.display = 'flex';
        }

        // Appliquer le thème (vérifier d'abord la préférence utilisateur, sinon le thème par défaut)
        const userPreference = localStorage.getItem('userThemePreference');
        const themeToApply = userPreference || siteSettings.defaultTheme || 'dark';

        if (themeToApply === 'light') {
            document.body.classList.add('light-theme');
            const icon = themeToggle.querySelector('i');
            if (icon) icon.className = 'fas fa-sun';
        }
    }
}

// Raccourcis clavier
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (isAdminMode) {
            saveData();
        }
    }

    if (e.key === 'Escape') {
        if (isAdminMode) {
            // Fermer les menus ouverts d'abord
            const openMenus = document.querySelectorAll('.resize-menu.active');
            if (openMenus.length > 0) {
                openMenus.forEach(menu => menu.classList.remove('active'));
            } else {
                exitAdminMode();
            }
        }
    }
});

// Fermer les menus de resize en cliquant ailleurs
document.addEventListener('click', (e) => {
    if (!e.target.closest('.resize-menu') && !e.target.closest('.resize')) {
        document.querySelectorAll('.resize-menu').forEach(menu => {
            menu.classList.remove('active');
        });
    }
});

// === GESTION DU FORMULAIRE DE CONTACT ===
function handleContactForm(event, blockId) {
    event.preventDefault();

    const form = event.target;
    const formData = {
        name: form.name.value,
        email: form.email.value,
        message: form.message.value
    };

    console.log('Formulaire soumis:', formData);

    // Afficher une notification de succès
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #51cf66 0%, #37b24d 100%);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        z-index: 9999;
        box-shadow: 0 4px 16px rgba(0,0,0,0.3);
        font-weight: 500;
    `;
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i> Message envoyé avec succès !<br>
        <small style="opacity: 0.9; font-size: 0.9em;">Configuration EmailJS nécessaire pour l'envoi réel</small>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 5000);

    // Réinitialiser le formulaire
    form.reset();

    // TODO: Intégrer avec EmailJS ou votre backend
    // Exemple avec EmailJS:
    // emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', formData)
    //     .then(() => { /* Success */ })
    //     .catch((error) => { /* Error */ });
}
