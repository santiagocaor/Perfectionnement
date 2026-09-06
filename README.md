# Grammaire Progressive du Français — Perfectionnement (B2 / C1 / C2)

Plateforme interactive d'étude et de perfectionnement grammatical en français, basée sur le manuel de référence *Grammaire progressive du français (Niveau Perfectionnement B2/C1/C2)*.

Déployé sur **GitHub Pages** : [https://santiagocaor.github.io/Perfectionnement/](https://santiagocaor.github.io/Perfectionnement/)

---

## 📚 Caractéristiques

- **Répertoire complet des chapitres** :
  - **A. Le lieu** : Prépositions, adverbes et verbes de déplacement.
  - **B. Le moment** : Durée, simultanéité, fréquence et chronologie.
  - **C. Le nom** : Articles, nominalisations, quantification et place des adjectifs.
  - **D. Le pronom** : Pronoms personnels, compléments (COD/COI), indéfinis et relatifs.
  - **E. Le verbe : les temps** : Indicatif, passé composé vs imparfait, passé simple, concordance.
  - **F. Le verbe : les modes** : Subjonctif, conditionnel, gérondif, passif et discours indirect.
  - **G. Le discours : les articulations logiques** : Cause, conséquence, but, opposition, concession et connecteurs.
  - **Évaluations et Index** : Bilan de niveau, corrigés et index lexical.

- **Fonctionnalités interactives** :
  - Recherche en temps réel par mot-clé, notion ou numéro de page du livre.
  - Filtres instantanés par grand domaine d'étude.
  - Thème Clair / Thème Sombre (*Light / Dark Mode*) avec persistance locale.
  - Conception 100% responsive adaptée aux téléphones, tablettes et ordinateurs.
  - Fiches individuelles d'apprentissage par sujet (dossier `Clases/`).

---

## 🛠️ Structure du Projet

```text
├── index.html                  # Page d'accueil et répertoire interactif
├── css/
│   └── style.css               # Système de design responsive
├── js/
│   ├── temas-data.js           # Base de données structurée des 95 sujets
│   └── app.js                  # Logique de recherche, filtres et interactions
├── Clases/
│   └── 01-dans-sur-a-chez.html # Fiche de la première leçon
├── temas.md                    # Sommaire brut de référence
└── README.md
```

---

## 🌐 Déploiement local

Pour tester localement :
```bash
python -m http.server 8080
```
Puis ouvrez `http://localhost:8080` dans votre navigateur.
