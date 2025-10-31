# 📜 MODE D'EMPLOI - Extension Text Extractor

## ✅ INSTALLATION

### 1. Installer l'extension
```
1. Ouvrez Chrome
2. Allez sur: chrome://extensions/
3. Activez "Mode développeur" (en haut à droite)
4. Cliquez "Charger l'extension non empaquetée"
5. Sélectionnez le dossier: /Users/lovisodin/Desktop/appscrolldownloadtext
6. L'extension apparaît (icône T dans la barre)
```

### 2. Après CHAQUE modification
```
⚠️ IMPORTANT:
1. chrome://extensions/ → Cliquez 🔄 sur l'extension
2. Fermez TOUS les onglets Chrome (Cmd+Q)
3. Rouvrez Chrome
4. Ouvrez un NOUVEL onglet
```

## 🎯 COMMENT UTILISER

### C'est ULTRA SIMPLE
```
1. Ouvrez n'importe quel site web
2. SCROLLEZ la page (c'est tout!)
3. Cliquez sur l'icône T
4. Lisez le texte dans la grande zone noire
5. Cliquez 📥 Download ou 📋 Copy
```

### Pas de boutons compliqués!
- Pas de "Refresh"
- Pas de "Auto-Scroll"  
- **JUSTE SCROLL = CAPTURE**

## 📺 Interface

```
┌────────────────────────────────┐
│ 📜 Text Extractor              │
│ Scroll to capture - Works...   │
├────────────────────────────────┤
│ [Toggle ON] Active             │
├────────────────────────────────┤
│ Text segments: 5               │
│ Last update: Just now          │
├────────────────────────────────┤
│ CAPTURED TEXT ▼                │
│ ┌────────────────────────────┐ │
│ │ Texte capturé ligne 1...   │ │
│ │                            │ │
│ │ Texte capturé ligne 2...   │ │
│ │                            │ │
│ │ Texte capturé ligne 3...   │ │
│ │ (scrollable)               │ │
│ └────────────────────────────┘ │
├────────────────────────────────┤
│ [📥 Download] [📋 Copy] [🗑️]   │
└────────────────────────────────┘
```

## 🔍 Fonctionnalités

### Textarea (zone de texte)
- **Cliquez dedans** → Tout se sélectionne
- **Scrollez** → Voir plus de texte
- **Agrandissez la fenêtre** → Textarea s'agrandit
- Police monospace (facile à lire)

### Boutons
- **📥 Download** - Télécharge en .txt
- **📋 Copy** - Copie dans presse-papiers
- **🗑️ Clear** - Efface tout

### Toggle
- **Vert "Active"** - Capture activée
- **Gris "Inactive"** - Capture désactivée

## 🌐 Fonctionne sur

- ✅ Sites statiques (blogs, Wikipedia, etc.)
- ✅ Sites dynamiques (React, Vue, etc.)
- ✅ Notion
- ✅ Slack
- ✅ GitHub
- ✅ X/Twitter
- ✅ Tous les sites web

## ⚙️ Comment ça marche

```javascript
Vous scrollez
   ↓
Attend 500ms
   ↓
Capture paragraphes visibles
   ↓
Filtre doublons
   ↓
Sauvegarde dans textarea
   ↓
Vous cliquez Download/Copy
```

## 🚫 Ce qui est filtré

- ❌ Menus de navigation (Home, Messages, etc.)
- ❌ Footer (Terms, Privacy Policy, etc.)
- ❌ Textes < 30 caractères
- ❌ Boutons (ALL CAPS)
- ❌ Chiffres seuls (44.7K posts)
- ❌ Code HTML/CSS/JS
- ❌ Doublons

## ✅ Ce qui est capturé

- ✅ Paragraphes (p)
- ✅ Titres (h1, h2, h3...)
- ✅ Listes (li)
- ✅ Citations (blockquote)
- ✅ Articles
- ✅ Texte >= 30 caractères
- ✅ Au moins 3 mots
- ✅ Dans l'ordre visuel (haut → bas)

## 🐛 Dépannage

### "Extension context invalidated"
```
→ Rechargez la PAGE (F5)
→ OU ouvrez un nouvel onglet
```

### Aucun texte capturé
```
1. Vérifiez Console (F12)
2. Scrollez plus
3. Testez sur Wikipedia
4. Vérifiez que Toggle = Active
```

### Trop de doublons
```
→ Normal, globalFinalCleanup() les enlève avant affichage
→ La textarea montre SEULEMENT les textes uniques
```

### Pas assez de texte
```
→ Les filtres sont stricts (min 30 chars, 3 mots)
→ Navigation/footer/UI sont filtrés
→ C'est normal!
```

## 📝 Exemples Concrets

### Wikipedia
```
Scrollez article Wikipedia
→ Capture tous les paragraphes
→ Dans l'ordre de l'article
→ Pas de menu/footer
```

### X/Twitter
```
Scrollez un thread
→ Capture les tweets
→ Pas les boutons "Like" etc.
→ Juste le contenu
```

### Notion
```
Scrollez votre page Notion
→ Capture les blocs de texte
→ Dans l'ordre visuel
→ Pas les menus
```

## ⚡ Raccourcis

- **Cliquez la textarea** = Sélectionne tout
- **Cmd+C / Ctrl+C** = Copie
- **Agrandir fenêtre** = Plus de texte visible

---

**Version Finale Simplifiée**
**Juste scroll = ça marche!** 🎉

