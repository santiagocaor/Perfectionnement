# 🇫🇷 Grammaire Progressive du Français — Perfectionnement (B2 / C1 / C2)

Plateforme interactive et référentiel structuré d'étude et de perfectionnement grammatical en français, basé sur le manuel de référence *Grammaire progressive du français (Niveau Perfectionnement B2/C1/C2)*.

🚀 **Déploiement en ligne (GitHub Pages)** : [https://santiagocaor.github.io/Perfectionnement/](https://santiagocaor.github.io/Perfectionnement/)

---

## 📚 Organisation et Structure des Documents

Le projet suit une architecture modulaire et standardisée divisée en trois piliers : l'application web interactive, les documents sources pédagogiques (Markdown & PDF) et les gabarits / documentation de référence.

```text
Perfectionnement/
├── index.html                           # Tableau de bord principal interactif
├── css/
│   ├── style.css                        # Système de design responsive & thèmes (Clair/Sombre)
│   ├── lecon.css                        # Styles communs aux leçons (à partir de la leçon 3)
│   └── lecon-dark.css                   # Mode sombre des leçons
├── js/
│   ├── temas-data.js                    # Base de données structurée des 95 sujets du cours
│   ├── app.js                           # Moteur de recherche temps réel, filtres et interactions
│   ├── lecon-commun.js                  # Accents et bouton flottant (toutes les leçons)
│   └── lecon.js                         # Audio, exercices et rédactions (à partir de la leçon 3)
│
├── Clases/                              # 🌐 Fiches de cours interactives Web (HTML)
│   ├── a-le-lieu/                       # Chapitre A · Le lieu
│   │   ├── 01-dans-sur-a-chez/          # Dossier de la Leçon 1
│   │   │   └── 01-dans-sur-a-chez.html  # Leçon 1 interactive avec audio, synthèses et quiz
│   │   ├── 02-dessus-dessous-dedans-dehors/ # Dossier de la Leçon 2
│   │   │   └── 02-dessus-dessous-dedans-dehors.html # Leçon 2 interactive
│   │   ├── 03-devant-derriere-en-haut-en-bas/ # Dossier de la Leçon 3
│   │   │   └── 03-devant-derriere-en-haut-en-bas.html # Leçon 3 interactive
│   │   ├── 04-entre-et-parmi-pres-et-proche/ # Dossier de la Leçon 4
│   │   │   └── 04-entre-et-parmi-pres-et-proche.html # Leçon 4 interactive
│   │   ├── …                            # Un dossier par leçon publiée (liste : README du chapitre)
│   │   └── README.md
│   ├── b-le-moment/                     # Chapitre B · Le moment
│   ├── c-le-nom/                        # Chapitre C · Le nom
│   ├── d-le-pronom/                     # Chapitre D · Le pronom
│   ├── e-le-verbe-les-temps/            # Chapitre E · Le verbe : les temps
│   ├── f-le-verbe-les-modes/            # Chapitre F · Le verbe : les modes
│   └── g-le-discours/                   # Chapitre G · Le discours et connecteurs logiques
│
├── Materiales/                          # 📄 Documents sources de cours (Markdown & PDF)
│   ├── 1. Le lieu/
│   │   ├── 1. DANS, SUR, À, CHEZ.md     # Fiche pédagogique en 4 phases
│   │   └── 1. DANS, SUR, À, CHEZ.pdf    # Version imprimable / exportée
│   ├── 2. Le moment/
│   ├── 3. Le nom/
│   ├── 4. Le pronom/
│   ├── 5. Le verbe - Les temps/
│   ├── 6. Le verbe - Les modes/
│   └── 7. Le discours - Les articulations logiques/
│
└── docs/                                # 📖 Documentation et Syllabus
    └── temas.md                         # Sommaire exhaustif des sujets du cours
```

---

## 🎯 Méthodologie Pédagogique (Système Hybride en 4 Phases)

Toutes les leçons créées dans `Materiales/` et `Clases/` respectent la structure méthodique suivante :

1. **Paso 1 : Comprensión Lógica Rápida (Atajo Técnico)**
   - Explication comparative Français ↔ Espagnol.
   - Table de décision binaire synthétique.
   - Exemples contrastés et alertes sur les pièges fréquents.
2. **Paso 2 : Fonética y Palabras Compuestas**
   - Paires minimales et prononciation critique.
   - Mécanique d'articulation buccale.
   - Formes composées et expressions idiomatiques.
3. **Paso 3 : Hoja Completa de Exercices**
   - Exercices transcrits avec gloses d'aide au vocabulaire pour travail autonome.
4. **Paso 4 : Sección de Exercices Resuelta y Explicada**
   - Solutions détaillées avec justifications grammaticales explicites.

---

## 💻 Fonctionnalités de l'Application Web

- **Recherche instantanée** : Filtrez par mot-clé, terme grammatical ou numéro de page du livre.
- **Filtres par chapitre** : Navigation fluide entre les 7 grands domaines grammaticaux.
- **Thème Clair / Thème Sombre** : Mode jour/nuit avec persistance dans le `localStorage`.
- **Lecteur Audio & Synthèse Vocale (Web Speech API)** : Écoute de la prononciation authentique en français.
- **Conception Responsive** : Interface soignée pour smartphones, tablettes et grands écrans.

---

## 🛠️ Lancement en Local

Pour exécuter l'application localement sur votre machine :

```bash
# Avec Python 3 :
python -m http.server 8080

# Ou avec Node.js (npx serve) :
npx serve .
```

Puis accédez à [`http://localhost:8080`](http://localhost:8080) dans votre navigateur.
