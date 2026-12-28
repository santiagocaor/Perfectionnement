// Base de datos completa de secciones y lecciones de Grammaire progressive du français (Perfectionnement B2/C1/C2)
const COURS_DATA = {
  metadata: {
    title: "Grammaire Progressive du Français",
    level: "Niveau Perfectionnement (B2 · C1 · C2)",
    description: "Plateforme interactive d'apprentissage et de perfectionnement grammatical pour les niveaux avancés.",
    totalChapters: 7,
    githubRepoUrl: "https://github.com/"
  },
  sections: [
    {
      id: "section-a",
      code: "A",
      title: "Le lieu",
      subtitle: "Prépositions, adverbes et verbes de déplacement",
      icon: "fa-compass",
      badgeColor: "blue",
      topics: [
        {
          id: "a-01",
          num: "1",
          title: "DANS, SUR, À, CHEZ",
          subtitle: "Prépositions de lieu",
          page: "10",
          status: "ready", // listo con página creada
          url: "Clases/a-le-lieu/01-dans-sur-a-chez/01-dans-sur-a-chez.html",
          tags: ["prépositions", "lieu", "dans", "sur", "à", "chez"]
        },
        {
          id: "a-02",
          num: "2",
          title: "DESSUS, DESSOUS, DEDANS, DEHORS",
          subtitle: "Prépositions et adverbes de lieu (1)",
          page: "12",
          status: "ready",
          url: "Clases/a-le-lieu/02-dessus-dessous-dedans-dehors/02-dessus-dessous-dedans-dehors.html",
          tags: ["prépositions", "adverbes", "lieu", "dessus", "dessous"]
        },
        {
          id: "a-03",
          num: "3",
          title: "DEVANT, DERRIÈRE, EN HAUT, EN BAS",
          subtitle: "Prépositions et adverbes de lieu (2)",
          page: "14",
          status: "ready",
          url: "Clases/a-le-lieu/03-devant-derriere-en-haut-en-bas/03-devant-derriere-en-haut-en-bas.html",
          tags: ["prépositions", "adverbes", "lieu", "position", "devant", "derrière"]
        },
        {
          id: "a-04",
          num: "4",
          title: "ENTRE et PARMI, PRÈS et PROCHE",
          subtitle: "Prépositions et adverbes de lieu (3)",
          page: "16",
          status: "ready",
          url: "Clases/a-le-lieu/04-entre-et-parmi-pres-et-proche/04-entre-et-parmi-pres-et-proche.html",
          tags: ["lieu", "entre", "parmi", "près", "prépositions", "adverbes", "distance", "d'entre", "proche", "auprès"]
        },
        {
          id: "a-05",
          num: "5",
          title: "ICI, LÀ, LÀ-BAS",
          subtitle: "Adverbes de lieu",
          page: "18",
          status: "ready",
          url: "Clases/a-le-lieu/05-ici-la-la-bas/05-ici-la-la-bas.html",
          tags: ["adverbes", "lieu", "ici", "là", "là-bas", "y", "mise en relief", "d'ici là", "jusqu'ici"]
        },
        {
          id: "a-06",
          num: "6",
          title: "VENIR, ALLER, APPORTER, EMPORTER",
          subtitle: "Verbes du voyage (1)",
          page: "20",
          status: "ready",
          url: "Clases/a-le-lieu/06-venir-aller-apporter-emporter/06-venir-aller-apporter-emporter.html",
          tags: ["verbes", "déplacement", "voyage", "apporter", "mouvement", "transport", "venir", "aller", "revenir", "retourner", "rentrer", "emporter", "amener", "emmener", "déposer"]
        },
        {
          id: "a-07",
          num: "7",
          title: "JOINDRE, REJOINDRE, PARTIR, QUITTER",
          subtitle: "Verbes du voyage (2)",
          page: "22",
          status: "ready",
          url: "Clases/a-le-lieu/07-joindre-rejoindre-partir-quitter/07-joindre-rejoindre-partir-quitter.html",
          tags: ["verbes", "quitter", "partir", "rejoindre", "mouvement", "voyage", "joindre", "rencontrer", "retrouver", "s'en aller", "se rendre", "regagner", "descendre", "bouger", "se déplacer", "marcher", "conduire", "voyager"]
        },
        {
          id: "a-08",
          num: "8",
          title: "EN CHINE, AU CHILI, À CUBA",
          subtitle: "Villes, pays, continents, îles",
          page: "24",
          status: "ready",
          url: "Clases/a-le-lieu/08-en-chine-au-chili-a-cuba/08-en-chine-au-chili-a-cuba.html",
          tags: ["pays", "villes", "géographie", "prépositions", "continents", "îles", "article", "à", "en", "au", "aux", "du", "de", "origine", "nationalités", "majuscule"]
        },
        {
          id: "a-09",
          num: "9",
          title: "EN Provence, DANS le Var, AU Québec",
          subtitle: "Régions, provinces, départements, États",
          page: "26",
          status: "ready",
          url: "Clases/a-le-lieu/09-en-provence-dans-le-var-au-quebec/09-en-provence-dans-le-var-au-quebec.html",
          tags: ["régions", "provinces", "départements", "prépositions", "États", "en", "dans le", "dans la", "au", "origine", "ailleurs", "quelque part", "partout", "nulle part", "lieu", "endroit", "place", "points cardinaux"]
        },
        {
          id: "a-rec-1",
          num: "✦",
          title: "Récréation n° 1 & Sondage-test n° 1",
          subtitle: "Exercices de consolidation et auto-évaluation",
          page: "28/30",
          status: "ready",
          url: "Clases/a-le-lieu/recreation-et-test-1/recreation-et-test-1.html",
          tags: ["test", "récréation", "lieu", "bilan", "expressions", "poème", "surnoms de pays", "prépositions"]
        }
      ]
    },
    {
      id: "section-b",
      code: "B",
      title: "Le moment",
      subtitle: "Date, durée, fréquence, chronologie et simultanéité",
      icon: "fa-clock",
      badgeColor: "amber",
      topics: [
        {
          id: "b-01",
          num: "10",
          title: "AU XXe siècle, EN été, FIN août",
          subtitle: "La date, la saison, le mois",
          page: "32",
          status: "ready",
          url: "Clases/b-le-moment/10-au-xxe-siecle-en-ete-fin-aout/10-au-xxe-siecle-en-ete-fin-aout.html",
          tags: ["temps", "date", "saison", "mois", "jour", "année", "décennie", "siècle", "époque", "le", "en", "au", "dans les", "au cours de", "début", "fin", "mi-", "milieu", "moitié", "avenir", "passé"]
        },
        {
          id: "b-02",
          num: "11",
          title: "À midi, LE matin, DU lundi AU jeudi",
          subtitle: "L'heure, le moment, l'intervalle",
          page: "34",
          status: "ready",
          url: "Clases/b-le-moment/11-a-midi-le-matin-du-lundi-au-jeudi/11-a-midi-le-matin-du-lundi-au-jeudi.html",
          tags: ["temps", "heure", "matin", "intervalle", "midi", "minuit", "matinée", "soir", "soirée", "après-midi", "avance", "retard", "en ce moment", "même temps", "de à", "du au", "à partir de", "jusqu'à", "jours de la semaine"]
        },
        {
          id: "b-03",
          num: "12",
          title: "CHAQUE jour, TOUS les jours, TOUS les trois jours",
          subtitle: "La fréquence",
          page: "36",
          status: "ready",
          url: "Clases/b-le-moment/12-chaque-jour-tous-les-jours-tous-les-trois-jours/12-chaque-jour-tous-les-jours-tous-les-trois-jours.html",
          tags: ["temps", "fréquence", "chaque", "tous", "tous les", "toutes les", "par", "sur", "fois", "un jour sur deux", "à chaque instant", "questions", "quel jour", "en quelle année", "à quelle heure", "à quelle époque", "combien de fois", "combien de temps", "la fois où", "chaque fois que"]
        },
        {
          id: "b-04",
          num: "13",
          title: "AN / ANNÉE, JOUR / JOURNÉE",
          subtitle: "Unités de temps",
          page: "38",
          status: "ready",
          url: "Clases/b-le-moment/13-an-annee-jour-journee/13-an-annee-jour-journee.html",
          tags: ["unités", "an", "année", "jour", "journée", "matin", "matinée", "soir", "soirée", "nuit", "nuitée", "mille", "millier", "million", "quantité", "durée", "fréquence", "bonsoir", "bonne soirée", "bonne nuit", "nouvel an"]
        },
        {
          id: "b-05",
          num: "14",
          title: "Ce JOUR-LÀ, la VEILLE, le LENDEMAIN",
          subtitle: "La chronologie",
          page: "40",
          status: "ready",
          url: "Clases/b-le-moment/14-ce-jour-la-la-veille-le-lendemain/14-ce-jour-la-la-veille-le-lendemain.html",
          tags: ["chronologie", "veille", "lendemain", "aujourd'hui", "ce jour-là", "hier", "la veille", "avant-hier", "l'avant-veille", "demain", "le lendemain", "après-demain", "le surlendemain", "prochain", "dernier", "suivant", "précédent", "d'avant", "d'après", "plus tôt", "plus tard", "il y a", "dans", "discours rapporté"]
        },
        {
          id: "b-06",
          num: "15",
          title: "PENDANT, EN, DANS, POUR",
          subtitle: "Le moment et la durée",
          page: "42",
          status: "ready",
          url: "Clases/b-le-moment/15-pendant-en-dans-pour/15-pendant-en-dans-pour.html",
          tags: ["durée", "pendant", "en", "dans", "pour", "dans les", "mettre à", "mettre pour", "passer à", "il m'a fallu", "ça m'a pris", "ça m'a demandé", "action continue", "résultat", "délai"]
        },
        {
          id: "b-07",
          num: "16",
          title: "IL Y A, DEPUIS, ÇA FAIT que",
          subtitle: "L'origine et la durée",
          page: "44",
          status: "ready",
          url: "Clases/b-le-moment/16-il-y-a-depuis-ca-fait-que/16-il-y-a-depuis-ca-fait-que.html",
          tags: ["origine", "durée", "depuis", "il y a", "ça fait que", "il y a que", "voilà que", "depuis combien de temps", "passé composé", "passé durable", "il y avait", "ça faisait", "récit au passé"]
        },
        {
          id: "b-08",
          num: "17",
          title: "DÈS, DEPUIS, AUSSITÔT, À PEINE",
          subtitle: "La simultanéité et la durée",
          page: "46-49",
          status: "ready",
          url: "Clases/b-le-moment/17-des-depuis-aussitot-a-peine/17-des-depuis-aussitot-a-peine.html",
          tags: ["simultanéité", "dès", "aussitôt", "tableau", "durée", "dès que", "depuis", "depuis que", "aussitôt que", "sitôt", "à peine", "désormais", "dorénavant", "d'ores et déjà", "de la peine", "la peine de", "futur antérieur", "questions"]
        },
        {
          id: "b-rec-2",
          num: "✦",
          title: "Récréation n° 2 & Sondage-test n° 2",
          subtitle: "Exercices de consolidation et auto-évaluation",
          page: "50/52",
          status: "ready",
          url: "Clases/b-le-moment/recreation-et-test-2/recreation-et-test-2.html",
          tags: ["test", "récréation", "moment", "bilan", "expressions", "temps", "durée", "cafés", "saint-glinglin", "dates"]
        }
      ]
    },
    {
      id: "section-c",
      code: "C",
      title: "Le nom",
      subtitle: "Articles, quantification, genre, adjectifs et nominalisations",
      icon: "fa-book-open",
      badgeColor: "emerald",
      topics: [
        {
          id: "c-01",
          num: "18",
          title: "UNE femme, LA femme",
          subtitle: "L'article défini et l'article indéfini",
          page: "54",
          status: "ready",
          url: "Clases/c-le-nom/18-une-femme-la-femme/18-une-femme-la-femme.html",
          tags: ["articles", "défini", "indéfini", "article défini", "article indéfini", "un", "une", "le", "la", "les", "l'", "élision", "liaison", "h aspiré", "h muet", "valeur générale", "déterminants"]
        },
        {
          id: "c-02",
          num: "19",
          title: "LES enfants, DES enfants, DE beaux enfants",
          subtitle: "L'article pluriel",
          page: "56",
          status: "ready",
          url: "Clases/c-le-nom/19-les-enfants-des-enfants-de-beaux-enfants/19-les-enfants-des-enfants-de-beaux-enfants.html",
          tags: ["articles", "pluriel", "des", "de", "article pluriel", "article défini", "article indéfini", "article contracté", "les", "d'", "d'autres", "des autres", "avoir besoin de", "avoir envie de", "avoir horreur de", "manquer de", "raffoler de", "adjectif avant le nom", "verbes de sentiment"]
        },
        {
          id: "c-03",
          num: "20",
          title: "LE directeur DE LA banque, UN directeur DE banque",
          subtitle: "Le complément du nom",
          page: "58",
          status: "ready",
          url: "Clases/c-le-nom/20-le-directeur-de-la-banque-un-directeur-de-banque/20-le-directeur-de-la-banque-un-directeur-de-banque.html",
          tags: ["nom", "complément", "de la", "de", "complément du nom", "du", "de l'", "des", "article défini", "article contracté", "nom composé", "appartenance", "catégorie", "valeur générique", "valeur particulière", "sortie de secours", "robe de mariée"]
        },
        {
          id: "c-04",
          num: "21",
          title: "Le nord DE LA France, l'histoire DE France",
          subtitle: "Le complément du nom : difficultés",
          page: "60",
          status: "ready",
          url: "Clases/c-le-nom/21-le-nord-de-la-france-l-histoire-de-france/21-le-nord-de-la-france-l-histoire-de-france.html",
          tags: ["nom", "difficultés", "géographie", "complément du nom", "de", "du", "de la", "des", "noms de pays", "article défini", "provenance", "ministère", "institution", "la plupart", "la majorité", "bien des", "pourcentage", "fraction", "quantité", "manque", "accord du verbe", "hôtel de ville"]
        },
        {
          id: "c-05",
          num: "22",
          title: "DU soleil, DE LA musique, DES vacances",
          subtitle: "L'article partitif",
          page: "62",
          status: "ready",
          url: "Clases/c-le-nom/22-du-soleil-de-la-musique-des-vacances/22-du-soleil-de-la-musique-des-vacances.html",
          tags: ["partitif", "du", "de la", "des", "article partitif", "article défini", "article indéfini", "de l'", "un", "le", "quantité indéfinie", "matière", "sentiments", "qualités", "météo", "musique", "couleurs", "retirer de l'argent"]
        },
        {
          id: "c-06",
          num: "23",
          title: "Un kilo DE sucre, 200 g DE sucre, PAS DE sucre",
          subtitle: "La quantification",
          page: "64",
          status: "ready",
          url: "Clases/c-le-nom/23-un-kilo-de-sucre-200-g-de-sucre-pas-de-sucre/23-un-kilo-de-sucre-200-g-de-sucre-pas-de-sucre.html",
          tags: ["quantité", "mesure", "pas de", "quantification", "partitif", "négation", "restriction", "ne que", "beaucoup de", "un peu de", "plus de", "guère", "jamais", "ni ni", "sans", "encore", "pas du tout", "rien du tout", "que de"]
        },
        {
          id: "c-07",
          num: "24",
          title: "Faire DU judo, avoir LA grippe, être fou DE joie",
          subtitle: "Articles : difficultés et locutions",
          page: "66",
          status: "ready",
          url: "Clases/c-le-nom/24-faire-du-judo-avoir-la-grippe-etre-fou-de-joie/24-faire-du-judo-avoir-la-grippe-etre-fou-de-joie.html",
          tags: ["articles", "locutions", "expressions", "partitif", "faire du", "jouer de", "jouer à", "avoir", "maladies", "sport", "musique", "avoir le temps", "avoir besoin de", "avoir envie de", "manquer de", "fou de joie"]
        },
        {
          id: "c-08",
          num: "25",
          title: "LE ciel, LE soleil, LA mer",
          subtitle: "Le genre du nom (masculin / féminin)",
          page: "68",
          status: "ready",
          url: "Clases/c-le-nom/25-le-ciel-le-soleil-la-mer/25-le-ciel-le-soleil-la-mer.html",
          tags: ["genre", "masculin", "féminin", "le ou la", "un ou une", "terminaisons", "suffixes", "-age", "-tion", "-eur", "-ette", "double genre", "homophones", "le poste", "la poste", "le tour", "la tour", "accord de l'adjectif"]
        },
        {
          id: "c-09",
          num: "26",
          title: "HAUSSE de la température, BAISSE des prix",
          subtitle: "Nominalisations de verbes et adjectifs",
          page: "70",
          status: "ready",
          url: "Clases/c-le-nom/26-hausse-de-la-temperature-baisse-des-prix/26-hausse-de-la-temperature-baisse-des-prix.html",
          tags: ["nominalisation", "style", "presse", "nom", "verbe", "adjectif", "suffixes", "-tion", "-ment", "-age", "-ure", "-té", "-esse", "titres de journaux", "hausse", "baisse", "faire du", "faire un"]
        },
        {
          id: "c-10",
          num: "27",
          title: "LES YEUX NOIRS, DES YEUX MAGNIFIQUES",
          subtitle: "L'article et les parties du corps",
          page: "74",
          status: "ready",
          url: "Clases/c-le-nom/27-les-yeux-noirs-des-yeux-magnifiques/27-les-yeux-noirs-des-yeux-magnifiques.html",
          tags: ["corps", "adjectif", "articles", "article défini", "article indéfini", "parties du corps", "possessif", "description physique", "portrait", "avoir mal à", "se casser", "se laver", "se faire couper", "yeux", "cheveux", "vêtements", "expressions", "avoir le bras long"]
        },
        {
          id: "c-11",
          num: "28",
          title: "Un PETIT commerçant, un commerçant PETIT",
          subtitle: "La place des adjectifs et particularités",
          page: "76-79",
          status: "ready",
          url: "Clases/c-le-nom/28-un-petit-commercant-un-commercant-petit/28-un-petit-commercant-un-commercant-petit.html",
          tags: ["adjectifs", "place", "sens", "place des adjectifs", "avant le nom", "après le nom", "changement de sens", "ancien", "grand", "petit", "pauvre", "propre", "seul", "drôle de", "premier", "dernier", "prochain", "bel", "vieil", "nouvel", "liaison", "h aspiré", "accord"]
        },
        {
          id: "c-rec-3",
          num: "✦",
          title: "Récréation n° 3 & Sondage-test n° 3",
          subtitle: "Exercices de consolidation et auto-évaluation",
          page: "80/82",
          status: "ready",
          url: "Clases/c-le-nom/recreation-et-test-3/recreation-et-test-3.html",
          tags: ["test", "nom", "bilan", "expressions", "articles", "genre", "synonymes", "étymologie", "cherchez la femme", "ordinateur"]
        }
      ]
    },
    {
      id: "section-d",
      code: "D",
      title: "Le pronom",
      subtitle: "Pronoms personnels, compléments, indéfinis et relatifs",
      icon: "fa-users",
      badgeColor: "purple",
      topics: [
        {
          id: "d-01",
          num: "29",
          title: "ÇA ou IL ?",
          subtitle: "Pronom sujet neutre ou impersonnel",
          page: "84",
          status: "planned",
          url: "Clases/29-ca-ou-il.html",
          tags: ["pronoms", "sujet", "neutre", "impersonnel", "ça", "il"]
        },
        {
          id: "d-02",
          num: "30",
          title: "ÇA, C'EST, IL EST",
          subtitle: "« Ça » ou « C'est », « C'est » ou « Il est »",
          page: "86-88",
          status: "planned",
          url: "Clases/30-ca-c-est-il-est.html",
          tags: ["pronoms", "ça", "c'est", "il est"]
        },
        {
          id: "d-03",
          num: "31",
          title: "MOI, je... TOI, tu... LUI, il",
          subtitle: "Pronoms personnels sujets et toniques",
          page: "90",
          status: "planned",
          url: "Clases/31-moi-je-toi-tu-lui-il.html",
          tags: ["pronoms", "personnels", "sujets", "toniques"]
        },
        {
          id: "d-04",
          num: "32",
          title: "JE LE vois. JE LUI parle. Je LUI ressemble.",
          subtitle: "Pronoms compléments directs et indirects",
          page: "92",
          status: "planned",
          url: "Clases/32-je-le-vois-je-lui-parle-je-lui-ressemble.html",
          tags: ["pronoms", "compléments", "COD", "COI"]
        },
        {
          id: "d-05",
          num: "33",
          title: "Je L'interroge. Je LUI pose une question",
          subtitle: "Pronoms compléments directs et indirects : difficultés",
          page: "96",
          status: "planned",
          url: "Clases/d05-cod-coi-difficultes.html",
          tags: ["COD", "COI", "nuances"]
        },
        {
          id: "d-06",
          num: "34",
          title: "EN, Y, LE -- de LUI, d'ELLE, d'EUX",
          subtitle: "Pronoms compléments neutres et postposés",
          page: "98",
          status: "planned",
          url: "Clases/d06-en-y-le-pronoms-neutres.html",
          tags: ["en", "y", "le", "neutre"]
        },
        {
          id: "d-07",
          num: "35",
          title: "TABLEAU RÉCAPITULATIF des pronoms",
          subtitle: "Verbes et pronoms compléments",
          page: "100",
          status: "planned",
          url: "Clases/d07-tableau-verbes-pronoms.html",
          tags: ["synthèse", "verbes", "pronoms"]
        },
        {
          id: "d-08",
          num: "36",
          title: "Je LES invite, je LES ai invités...",
          subtitle: "Place des pronoms compléments (1 ou 2 pronoms, négation)",
          page: "102-106",
          status: "planned",
          url: "Clases/d08-place-pronoms-complements.html",
          tags: ["place", "ordre", "double pronom", "négation"]
        },
        {
          id: "d-09",
          num: "37",
          title: "QUELQU'UN, N'IMPORTE QUI, QUICONQUE...",
          subtitle: "Pronoms et adjectifs indéfinis d'identité",
          page: "108",
          status: "planned",
          url: "Clases/d09-indefinis-identite.html",
          tags: ["indéfinis", "identité", "quiconque"]
        },
        {
          id: "d-10",
          num: "38",
          title: "QUELQUES-UNS, PLUSIEURS, CHACUN",
          subtitle: "Pronoms et adjectifs indéfinis de quantité",
          page: "110",
          status: "planned",
          url: "Clases/d10-indefinis-quantite.html",
          tags: ["indéfinis", "quantité", "chacun"]
        },
        {
          id: "d-11",
          num: "39",
          title: "TOUT, TOUTE, TOUS, TOUTES",
          subtitle: "Adjectif, pronom et adverbe indéfinis",
          page: "112-114",
          status: "planned",
          url: "Clases/d11-tout-toute-tous-toutes.html",
          tags: ["tout", "tous", "adverbe"]
        },
        {
          id: "d-12",
          num: "40",
          title: "QUI, QUE, DONT, OÙ",
          subtitle: "Pronoms relatifs simples",
          page: "116",
          status: "planned",
          url: "Clases/d12-relatifs-simples.html",
          tags: ["relatifs", "qui", "que", "dont", "où"]
        },
        {
          id: "d-13",
          num: "41",
          title: "LEQUEL, AUQUEL, DUQUEL...",
          subtitle: "Pronoms relatifs composés",
          page: "120",
          status: "planned",
          url: "Clases/d13-relatifs-composes.html",
          tags: ["relatifs composés", "lequel", "auquel"]
        },
        {
          id: "d-14",
          num: "42",
          title: "CE QUI..., CE QUE..., CE DONT...",
          subtitle: "Pronom relatif neutre et mise en relief",
          page: "124",
          status: "planned",
          url: "Clases/d14-relatifs-neutres-mise-en-relief.html",
          tags: ["mise en relief", "ce qui", "ce que"]
        },
        {
          id: "d-15",
          num: "43",
          title: "QUI EST-CE QUI... ? QU'EST-CE QUI... ?",
          subtitle: "Pronoms interrogatifs et pronoms relatifs",
          page: "126",
          status: "planned",
          url: "Clases/d15-pronoms-interrogatifs.html",
          tags: ["interrogatifs", "qui est-ce", "qu'est-ce"]
        },
        {
          id: "d-rec-4",
          num: "✦",
          title: "Récréation n° 4 & Sondage-test n° 4",
          subtitle: "Contrôle des pronoms",
          page: "128/130",
          status: "review",
          url: "Clases/rec-04-le-pronom.html",
          tags: ["test", "pronoms"]
        }
      ]
    },
    {
      id: "section-e",
      code: "E",
      title: "Le verbe : les temps",
      subtitle: "Indicatif, passé composé, imparfait, passé simple et accords",
      icon: "fa-layer-group",
      badgeColor: "rose",
      topics: [
        {
          id: "e-01",
          num: "44",
          title: "Je VAIS PARTIR. Je PARTIRAI.",
          subtitle: "Le futur proche et le futur simple",
          page: "132",
          status: "planned",
          url: "Clases/e01-futur-proche-futur-simple.html",
          tags: ["futur", "proche", "simple"]
        },
        {
          id: "e-02",
          num: "45",
          title: "IL NEIGEAIT, J'AI GLISSÉ.",
          subtitle: "L'imparfait et le passé composé (1)",
          page: "134",
          status: "planned",
          url: "Clases/e02-imparfait-passe-compose-1.html",
          tags: ["passé composé", "imparfait", "narration"]
        },
        {
          id: "e-03",
          num: "46",
          title: "Avant, je FUMAIS, J'AI FUMÉ pendant 20 ans...",
          subtitle: "L'imparfait et le passé composé (2)",
          page: "138",
          status: "planned",
          url: "Clases/e03-imparfait-passe-compose-2.html",
          tags: ["passé composé", "imparfait", "durée"]
        },
        {
          id: "e-04",
          num: "47",
          title: "Elle le VIT. Elle l'APPELA. Elle COURUT vers lui...",
          subtitle: "Le passé simple",
          page: "142",
          status: "planned",
          url: "Clases/e04-passe-simple.html",
          tags: ["passé simple", "littéraire"]
        },
        {
          id: "e-05",
          num: "48",
          title: "Dès que j'AVAIS FAIT / J'EUS FAIT / J'AURAI FAIT...",
          subtitle: "Plus-que-parfait, passé antérieur, futur antérieur",
          page: "144",
          status: "planned",
          url: "Clases/e05-temps-composes-anteriorite.html",
          tags: ["antériorité", "plus-que-parfait", "futur antérieur"]
        },
        {
          id: "e-06",
          num: "49",
          title: "LES TEMPS du PASSÉ : difficultés",
          subtitle: "Passé composé, imparfait et plus-que-parfait",
          page: "148-150",
          status: "planned",
          url: "Clases/e06-temps-du-passe-difficultes.html",
          tags: ["temps du passé", "difficultés"]
        },
        {
          id: "e-07",
          num: "50",
          title: "Les TEMPS de l'INDICATIF",
          subtitle: "Formation des temps simples et composés",
          page: "154-156",
          status: "planned",
          url: "Clases/e07-temps-indicatif-formation.html",
          tags: ["indicatif", "formation", "conjugaison"]
        },
        {
          id: "e-08",
          num: "51",
          title: "ILS SE SONT VUS, ILS SE SONT PLU.",
          subtitle: "Accord du participe passé avec être, avoir et infinitif",
          page: "158-160",
          status: "planned",
          url: "Clases/e08-accord-participe-passe.html",
          tags: ["accord", "participe passé", "règles"]
        },
        {
          id: "e-09",
          num: "52",
          title: "NE ... PAS, NE ... RIEN, NE ... PERSONNE.",
          subtitle: "Formes et place de la négation",
          page: "164-168",
          status: "planned",
          url: "Clases/e09-negation-formes-place.html",
          tags: ["négation", "personne", "rien"]
        },
        {
          id: "e-rec-5",
          num: "✦",
          title: "Récréation n° 5 & Sondage-test n° 5",
          subtitle: "Validation des temps verbaux",
          page: "170/172",
          status: "review",
          url: "Clases/rec-05-temps.html",
          tags: ["test", "temps"]
        }
      ]
    },
    {
      id: "section-f",
      code: "F",
      title: "Le verbe : les modes",
      subtitle: "Subjonctif, conditionnel, gérondif, passif et discours indirect",
      icon: "fa-brain",
      badgeColor: "indigo",
      topics: [
        {
          id: "f-01",
          num: "53",
          title: "Tu crois qu'IL VIENDRA ? J'aimerais qu'IL VIENNE.",
          subtitle: "Subjonctif : verbes introducteurs (1)",
          page: "174",
          status: "planned",
          url: "Clases/f01-subjonctif-verbes-1.html",
          tags: ["subjonctif", "volonté", "sentiment"]
        },
        {
          id: "f-02",
          num: "54",
          title: "CROYEZ-VOUS qu'IL SOIT coupable ? SUPPOSONS qu'il le SOIT",
          subtitle: "Subjonctif : verbes introducteurs (2)",
          page: "178",
          status: "planned",
          url: "Clases/f02-subjonctif-verbes-2.html",
          tags: ["subjonctif", "doute", "opinion"]
        },
        {
          id: "f-03",
          num: "55",
          title: "Il faut que JE PARTE. IL se peut qu'IL PLEUVE...",
          subtitle: "Subjonctif : formes impersonnelles",
          page: "180",
          status: "planned",
          url: "Clases/f03-subjonctif-formes-impersonnelles.html",
          tags: ["subjonctif", "impersonnel", "falloir"]
        },
        {
          id: "f-04",
          num: "56",
          title: "JE cherche un studio QUI SOIT bon marché.",
          subtitle: "Subjonctif : subordonnées relatives",
          page: "182",
          status: "planned",
          url: "Clases/f04-subjonctif-relatives.html",
          tags: ["subjonctif", "relatives", "souhait"]
        },
        {
          id: "f-05",
          num: "57",
          title: "AVANT QU'il ne PARTE / JUSQU'À CE QU'il PARTE",
          subtitle: "Expressions de temps suivies du subjonctif (+ Tableau)",
          page: "184-186",
          status: "planned",
          url: "Clases/f05-subjonctif-expressions-temps.html",
          tags: ["subjonctif", "temps", "avant que"]
        },
        {
          id: "f-06",
          num: "58",
          title: "FORMATION du SUBJONCTIF",
          subtitle: "Présent, passé, imparfait et plus-que-parfait",
          page: "188-190",
          status: "planned",
          url: "Clases/f06-formation-du-subjonctif.html",
          tags: ["subjonctif", "formation", "irréguliers"]
        },
        {
          id: "f-07",
          num: "59",
          title: "S'IL FAISAIT beau, ON IRAIT à la plage",
          subtitle: "La condition : les hypothèses avec « si » & conditionnel",
          page: "192",
          status: "planned",
          url: "Clases/f07-condition-hypotheses-si.html",
          tags: ["conditionnel", "si", "hypothèse"]
        },
        {
          id: "f-08",
          num: "60",
          title: "IL FERAIT beau, ON IRAIT à la plage",
          subtitle: "La condition : les hypothèses sans « si »",
          page: "196",
          status: "planned",
          url: "Clases/f08-condition-sans-si.html",
          tags: ["conditionnel", "sans si"]
        },
        {
          id: "f-09",
          num: "61",
          title: "LES SUBORDONNÉES de CONDITION",
          subtitle: "La condition : indicatif ou subjonctif",
          page: "198",
          status: "planned",
          url: "Clases/f09-subordonnees-condition.html",
          tags: ["condition", "à condition que", "pourvu que"]
        },
        {
          id: "f-10",
          num: "62",
          title: "Ce pull A ÉTÉ FABRIQUÉ en Chine. IL SE LAVE à 30°",
          subtitle: "La forme passive et tournures passives",
          page: "200",
          status: "planned",
          url: "Clases/f10-forme-passive.html",
          tags: ["voix passive", "passif"]
        },
        {
          id: "f-11",
          num: "63",
          title: "Maigrissez EN DORMANT ! Cherche vendeur AYANT voiture.",
          subtitle: "Le gérondif et le participe présent",
          page: "202",
          status: "planned",
          url: "Clases/f11-gerondif-participe-present.html",
          tags: ["gérondif", "participe présent", "en dormant"]
        },
        {
          id: "f-12",
          num: "64",
          title: "Un homme PRÉVOYANT, Une femme PRÉVOYANTE.",
          subtitle: "L'adjectif verbal",
          page: "204",
          status: "planned",
          url: "Clases/f12-adjectif-verbal.html",
          tags: ["adjectif verbal", "orthographe"]
        },
        {
          id: "f-13",
          num: "65",
          title: "Il m'a dit qu'il AVAIT vingt ans et qu'il ALLAIT se marier.",
          subtitle: "Le discours indirect et concordance des temps",
          page: "206",
          status: "planned",
          url: "Clases/f13-discours-indirect.html",
          tags: ["discours indirect", "concordance"]
        },
        {
          id: "f-rec-6",
          num: "✦",
          title: "Récréation n° 6 & Sondage-test n° 6",
          subtitle: "Évaluation sur les modes verbaux",
          page: "210/212",
          status: "review",
          url: "Clases/rec-06-modes.html",
          tags: ["test", "modes"]
        }
      ]
    },
    {
      id: "section-g",
      code: "G",
      title: "Le discours : les articulations logiques",
      subtitle: "Cause, conséquence, but, opposition, concession, comparaison et liaisons",
      icon: "fa-project-diagram",
      badgeColor: "teal",
      topics: [
        {
          id: "g-01",
          num: "66",
          title: "PARCE QUE, COMME, PUISQUE, CAR",
          subtitle: "La cause (1)",
          page: "214",
          status: "planned",
          url: "Clases/g01-cause-1.html",
          tags: ["cause", "parce que", "puisque"]
        },
        {
          id: "g-02",
          num: "67",
          title: "À CAUSE de, GRÂCE à, FAUTE de, POUR, PAR",
          subtitle: "La cause (2)",
          page: "218",
          status: "planned",
          url: "Clases/g02-cause-2.html",
          tags: ["cause", "grâce à", "à cause de"]
        },
        {
          id: "g-03",
          num: "68",
          title: "D'AUTANT PLUS que, NON que, SOIT que",
          subtitle: "La cause (3)",
          page: "220",
          status: "planned",
          url: "Clases/g03-cause-3.html",
          tags: ["cause", "d'autant plus", "subjonctif"]
        },
        {
          id: "g-04",
          num: "69",
          title: "SACHANT que, AYANT COMPRIS que",
          subtitle: "La cause (4) : participes et gérondifs",
          page: "222",
          status: "planned",
          url: "Clases/g04-cause-4.html",
          tags: ["cause", "participes", "style soutenu"]
        },
        {
          id: "g-05",
          num: "70",
          title: "DONC, ALORS, D'OÙ, PAR CONSÉQUENT",
          subtitle: "La conséquence (1)",
          page: "224",
          status: "planned",
          url: "Clases/g05-consequence-1.html",
          tags: ["conséquence", "donc", "par conséquent"]
        },
        {
          id: "g-06",
          num: "71",
          title: "SI, TELLEMENT, TANT, TEL",
          subtitle: "La conséquence (2)",
          page: "226",
          status: "planned",
          url: "Clases/g06-consequence-2.html",
          tags: ["conséquence", "tellement", "tant"]
        },
        {
          id: "g-07",
          num: "72",
          title: "TROP pour que, ASSEZ pour que, SANS que",
          subtitle: "La conséquence (3)",
          page: "228",
          status: "planned",
          url: "Clases/g07-consequence-3.html",
          tags: ["conséquence", "trop pour que", "sans que"]
        },
        {
          id: "g-08",
          num: "73",
          title: "POUR que, AFIN que, DE SORTE que",
          subtitle: "Le but (la finalité)",
          page: "230",
          status: "planned",
          url: "Clases/g08-le-but.html",
          tags: ["but", "afin que", "pour que"]
        },
        {
          id: "g-09",
          num: "74",
          title: "PROVOQUER, ATTEINDRE, AVOIR un IMPACT",
          subtitle: "Verbes et noms de cause, conséquence et but",
          page: "232-236",
          status: "planned",
          url: "Clases/g09-verbes-noms-cause-but.html",
          tags: ["lexique", "impact", "provoquer"]
        },
        {
          id: "g-10",
          num: "75",
          title: "MAIS, CEPENDANT, TOUTEFOIS",
          subtitle: "L'opposition et la concession (1)",
          page: "238",
          status: "planned",
          url: "Clases/g10-opposition-concession-1.html",
          tags: ["opposition", "cependant", "toutefois"]
        },
        {
          id: "g-11",
          num: "76",
          title: "BIEN que, QUOIQUE, QUI que, QUOI que",
          subtitle: "L'opposition et la concession (2)",
          page: "240",
          status: "planned",
          url: "Clases/g11-opposition-concession-2.html",
          tags: ["concession", "bien que", "quoique"]
        },
        {
          id: "g-12",
          num: "77",
          title: "OR, AVOIR BEAU, QUITTE À",
          subtitle: "L'opposition et la concession (3)",
          page: "242",
          status: "planned",
          url: "Clases/g12-opposition-concession-3.html",
          tags: ["concession", "avoir beau", "quitte à"]
        },
        {
          id: "g-13",
          num: "78",
          title: "EN EFFET, EN FAIT, D'AILLEURS, PAR AILLEURS",
          subtitle: "L'explication et la justification",
          page: "244",
          status: "planned",
          url: "Clases/g13-explication-justification.html",
          tags: ["explication", "en effet", "d'ailleurs"]
        },
        {
          id: "g-14",
          num: "79",
          title: "PLUS, MOINS, AUTANT, BIEN, MIEUX, MEILLEUR",
          subtitle: "Comparatifs et superlatifs",
          page: "246",
          status: "planned",
          url: "Clases/g14-comparatifs-superlatifs.html",
          tags: ["comparaison", "mieux", "meilleur"]
        },
        {
          id: "g-15",
          num: "80",
          title: "COMME, AINSI QUE, LE MÊME, TEL",
          subtitle: "La comparaison (la similitude)",
          page: "248",
          status: "planned",
          url: "Clases/g15-comparaison-similitude.html",
          tags: ["comparaison", "tel", "comme"]
        },
        {
          id: "g-16",
          num: "81",
          title: "CONJONCTIONS et TEMPS des verbes",
          subtitle: "Tableau récapitulatif complet",
          page: "250/251",
          status: "planned",
          url: "Clases/g16-tableau-conjonctions-temps.html",
          tags: ["tableau", "conjonctions", "modes"]
        },
        {
          id: "g-17",
          num: "82",
          title: "LES PRÉPOSITIONS (1) : suivies d'un verbe",
          subtitle: "Verbes sans préposition, avec DE ou À",
          page: "252-256",
          status: "planned",
          url: "Clases/g17-prepositions-verbes.html",
          tags: ["prépositions", "verbes", "à", "de"]
        },
        {
          id: "g-18",
          num: "83",
          title: "LES PRÉPOSITIONS (2) : suivies d'un nom",
          subtitle: "Régimes prépositionnels nominaux",
          page: "258",
          status: "planned",
          url: "Clases/g18-prepositions-noms.html",
          tags: ["prépositions", "noms"]
        },
        {
          id: "g-19",
          num: "84",
          title: "L'ORGANISATION du DISCOURS (1)",
          subtitle: "Emploi des mots de liaison et connecteurs logiques",
          page: "260-264",
          status: "planned",
          url: "Clases/g19-organisation-discours-connecteurs.html",
          tags: ["connecteurs", "liaisons", "texte"]
        },
        {
          id: "g-20",
          num: "85",
          title: "L'ORGANISATION du DISCOURS (2)",
          subtitle: "Difficultés, nuances et registres de langue",
          page: "272",
          status: "planned",
          url: "Clases/g20-organisation-discours-difficultes.html",
          tags: ["discours", "nuances", "registres"]
        },
        {
          id: "g-rec-8",
          num: "✦",
          title: "Récréation n° 8 & Test n° 8",
          subtitle: "Épreuve de synthèse sur les articulations logiques",
          page: "274/277",
          status: "review",
          url: "Clases/rec-08-discours.html",
          tags: ["test", "discours"]
        }
      ]
    },
    {
      id: "section-tests",
      code: "TESTS",
      title: "Évaluations et Index",
      subtitle: "Bilan global, corrigés et index lexical et grammatical",
      icon: "fa-clipboard-check",
      badgeColor: "gold",
      topics: [
        {
          id: "t-01",
          num: "★",
          title: "TEST d'ÉVALUATION GLOBAL",
          subtitle: "Test complet de niveau Perfectionnement (B2/C1/C2)",
          page: "278-281",
          status: "planned",
          url: "Clases/test-evaluation-global.html",
          tags: ["évaluation", "bilan", "examen"]
        },
        {
          id: "t-02",
          num: "★",
          title: "CORRIGÉ DU TEST D'ÉVALUATION",
          subtitle: "Solutions détaillées et explications",
          page: "287",
          status: "planned",
          url: "Clases/corrige-test-evaluation.html",
          tags: ["corrigé", "réponses"]
        },
        {
          id: "t-03",
          num: "★",
          title: "INDEX GRAMMATICAL ET LEXICAL",
          subtitle: "Index alphabétique de référence",
          page: "282-286",
          status: "planned",
          url: "Clases/index-grammatical.html",
          tags: ["index", "lexique", "recherche"]
        }
      ]
    }
  ]
};
