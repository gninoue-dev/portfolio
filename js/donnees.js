// ============================================
// SOURCE DE DONNÉES UNIQUE
// Contenu partagé par les 3 thèmes : profil, liens,
// compétences, projets. Aucun thème ne duplique ces infos.
// Les textes traduisibles sont des objets { fr, en }.
// Une valeur vide ('') = information manquante : le site
// affiche un espace réservé (voir QUESTIONS.md / RESSOURCES.md).
// ============================================
const donnees = {
  profil: {
    nomComplet: 'Gninoue Jean-Marc',
    prenom: 'Jean-Marc',
    pseudo: 'Dev Gninoue',
    pseudoJeu: 'OZEN', // pseudo en jeu et en montage vidéo
    photo: 'res/photo-pro-720.jpg',
    photoWebp: 'res/photo-pro-720.webp',
    langageFavori: 'C++',
    // Les années d'expérience se calculent depuis cette année de début
    anneeDebut: 2024,
    ville: { fr: "Abidjan, Côte d'Ivoire", en: 'Abidjan, Ivory Coast' },
    personnalite: {
      fr: "Je suis quelqu'un qui aime apprendre et découvrir de nouvelles choses : en bref, un curieux.",
      en: 'I love learning and discovering new things: in short, a curious mind.'
    },
    citation: {
      fr: "La vie est comme un MMORPG : amasse plein de skills et tu n'en seras pas déçu.",
      en: "Life is like an MMORPG: stack up plenty of skills and you won't be disappointed."
    },
    animesFavoris: [
      { fr: "L'Attaque des Titans", en: 'Attack on Titan' },
      'Hajime no Ippo', 'Re:Zero', 'Monster', 'Death Note', 'Erased'
    ],
    jeuxFavoris: [
      'Watch Dogs', 'GTA San Andreas',
      { fr: 'God of War (I à III)', en: 'God of War (I to III)' }
    ],
    personnagesTekken: ['Bob', 'Nina'],
    idole: { fr: 'Kylian Mbappé (football)', en: 'Kylian Mbappé (football)' }
  },

  liens: {
    email: 'devgninoue@gmail.com',
    whatsapp: '2250103508128',
    whatsappAffiche: '+225 01 03 50 81 28',
    github: 'https://github.com/gninoue-dev',
    // ---------- Réseaux : coller l'adresse entre les guillemets ----------
    // Un réseau vide n'est pas affiché ; rempli, son icône apparaît dans le footer.
    linkedin: '', // ex. 'https://www.linkedin.com/in/ton-profil'
    tiktok: '', // ex. 'https://www.tiktok.com/@ton-pseudo'
    facebook: '',
    instagram: '',
    // ---------- CV ----------
    // Déposer le PDF dans res/ puis écrire : cv: 'res/cv-gninoue-jean-marc.pdf'
    // Le bouton passe alors de "Demander mon CV" à "Télécharger mon CV" partout.
    cv: 'res/cv-gninoue-jean-marc.pdf',
    // Point d'accès du formulaire de contact (FormSubmit, en AJAX)
    formulaire: 'https://formsubmit.co/ajax/Devgninoue@gmail.com'
  },

  // ---------- Ajouter une compétence ----------
  // Une ligne suffit : elle apparaît dans les 3 thèmes (et devient une
  // orbe de plus dans le jeu). Icônes : https://fontawesome.com/search?o=r&m=free
  // categorie : web | logiciel | jeu | creation | outil
  competences: [
    { nom: 'HTML', icone: 'fa-brands fa-html5', categorie: 'web' },
    { nom: 'CSS', icone: 'fa-brands fa-css3-alt', categorie: 'web' },
    { nom: 'JavaScript', icone: 'fa-brands fa-js', categorie: 'web' },
    { nom: 'React', icone: 'fa-brands fa-react', categorie: 'web' },
    { nom: 'PHP', icone: 'fa-brands fa-php', categorie: 'web' },
    { nom: 'Laravel', icone: 'fa-brands fa-laravel', categorie: 'web' },
    { nom: 'Java', icone: 'fa-brands fa-java', categorie: 'web' },
    { nom: 'Spring Boot', icone: 'fa-solid fa-leaf', categorie: 'web' },
    { nom: 'RabbitMQ', icone: 'fa-solid fa-envelopes-bulk', categorie: 'web' },
    { nom: 'MySQL / SQL', icone: 'fa-solid fa-database', categorie: 'web' },
    { nom: 'PostgreSQL', icone: 'fa-solid fa-database', categorie: 'web' },
    { nom: 'C', icone: 'fa-solid fa-code', categorie: 'logiciel' },
    { nom: 'C++', icone: 'fa-solid fa-code', categorie: 'logiciel' },
    { nom: 'Python', icone: 'fa-brands fa-python', categorie: 'logiciel' },
    { nom: 'Kotlin', icone: 'fa-solid fa-mobile-screen-button', categorie: 'logiciel' },
    { nom: 'Dart (notions)', icone: 'fa-solid fa-mobile-screen-button', categorie: 'logiciel' },
    { nom: 'GDScript', icone: 'fa-solid fa-gamepad', categorie: 'jeu' },
    { nom: 'Blender', icone: 'fa-solid fa-cube', categorie: 'jeu' },
    { nom: 'After Effects', icone: 'fa-solid fa-film', categorie: 'creation' },
    { nom: 'Photoshop', icone: 'fa-solid fa-image', categorie: 'creation' },
    { nom: 'Figma', icone: 'fa-brands fa-figma', categorie: 'creation' },
    { nom: 'Git / GitHub', icone: 'fa-brands fa-github', categorie: 'outil' }
  ],

  // statut : termine | encours
  // categorie : jeu | web | ia | outil
  // nom : texte simple ou { fr, en }
  // codeBientot : true si le code sera publié plus tard (au lieu de "Code privé")
  // vedette : true pour le projet phare (affiché en premier, avec un badge)
  // dates : premier et dernier commit du dépôt, pour placer le clip sur la frise de l'accueil
  // lienTelechargement : page de téléchargement du logiciel (facultatif)
  // image : '' tant que la capture n'est pas fournie (RESSOURCES.md)
  projets: [
    {
      id: 'worldnime2d',
      dates: ['2026-10-15', '2026-10-16'],
      nom: 'Worldnime2D',
      description: {
        fr: "Éditeur d'animation 2D par squelette, libre et open source, pour Windows et Linux : os, maillages, contraintes, skins, export et runtime Godot 4. Accompagné d'une formation vidéo de 22 leçons.",
        en: 'Free and open source 2D skeletal animation editor for Windows and Linux: bones, meshes, constraints, skins, export and a Godot 4 runtime. Comes with a 22-lesson video course.'
      },
      technos: ['JavaScript', 'Electron', 'PixiJS'],
      categorie: 'outil',
      image: 'res/projets/worldnime2d.webp',
      lienCode: 'https://github.com/gninoue-dev/Worldnime2D',
      lienDemo: '',
      lienTelechargement: 'https://github.com/gninoue-dev/Worldnime2D/releases/tag/v0.8.0',
      statut: 'termine',
      vedette: true
    },
    {
      id: 'chap-chap',
      dates: ['2026-03-20', '2026-10-28'],
      nom: 'CHAP-CHAP',
      description: {
        fr: 'Marketplace e-commerce ivoirienne multi-vendeurs : catalogue, panier, commandes, espaces vendeur et administrateur, vitrine 3D.',
        en: 'Ivorian multi-vendor e-commerce marketplace: catalog, cart, orders, seller and admin areas, 3D showcase.'
      },
      technos: ['React', 'Supabase', 'Vite'],
      categorie: 'web',
      image: 'res/projets/chap-chap.webp',
      lienCode: 'https://github.com/gninoue-dev/CHAP-CHAP',
      lienDemo: 'https://gninoue-dev.github.io/CHAP-CHAP/',
      statut: 'encours'
    },
    {
      id: 'editsensei',
      dates: ['2026-05-16', '2026-10-13'],
      nom: 'EditSensei AI',
      description: {
        fr: "Assistant IA pour Adobe After Effects : on décrit le montage en langage naturel, l'IA le traduit en actions dans le logiciel et dialogue avec le monteur pendant l'édition.",
        en: 'AI assistant for Adobe After Effects: describe the edit in plain language, the AI turns it into actions inside the software and talks with the editor while editing.'
      },
      technos: ['Python', 'FastAPI', 'React', 'WebSocket', 'After Effects'],
      categorie: 'ia',
      image: 'res/projets/editsensei.webp',
      lienCode: 'https://github.com/gninoue-dev/EditSensei_AI',
      lienDemo: '',
      statut: 'encours'
    },
    {
      id: 'tontina',
      dates: ['2026-10-12', '2026-10-28'],
      nom: 'Tontina',
      description: {
        fr: 'Application web de gestion des tontines : membres, tirage au sort, cotisations en espèces ou en mobile money, pénalités, rappels et page publique de transparence.',
        en: 'Web app for managing tontines (rotating savings groups): members, draw, cash or mobile money contributions, penalties, reminders and a public transparency page.'
      },
      technos: ['Laravel', 'PHP', 'Tailwind CSS', 'SQLite'],
      categorie: 'web',
      image: 'res/projets/tontina.webp',
      lienCode: 'https://github.com/gninoue-dev/tontina',
      lienDemo: '',
      statut: 'termine'
    },
    {
      id: 'microservices',
      dates: ['2026-12-02', '2026-12-09'],
      nom: { fr: 'Plateforme e-commerce en microservices', en: 'Microservices e-commerce platform' },
      description: {
        fr: "Projet universitaire mené en équipe : j'ai développé les services stock et notification, reliés au service commande par des messages RabbitMQ.",
        en: 'University team project: I developed the stock and notification services, connected to the order service through RabbitMQ messages.'
      },
      technos: ['Java', 'Spring Boot', 'RabbitMQ'],
      categorie: 'web',
      image: '',
      lienCode: '', // dépôt privé de l'équipe
      lienDemo: '',
      statut: 'termine'
    },
    {
      id: 'lasespada',
      dates: ['2026-05-07', '2026-12-23'],
      nom: 'Lasespada',
      description: {
        fr: "Détection de fraude à l'assurance, réalisée en équipe et en 2 jours : 2e place à un hackathon universitaire. J'ai développé le back-end.",
        en: 'Insurance fraud detection, built as a team in 2 days: 2nd place at a university hackathon. I developed the back end.'
      },
      technos: ['PHP', 'MySQL'],
      categorie: 'web',
      image: 'res/projets/lasespada.webp',
      lienCode: 'https://github.com/gninoue-dev/lasespada',
      lienDemo: '',
      statut: 'termine'
    },
    {
      id: 'djoman',
      dates: ['2026-05-19', '2026-10-11'],
      nom: 'DJOMAN',
      description: {
        fr: "Application Android d'organisation personnelle pensée pour l'Afrique : emploi du temps, habitudes, objectifs et minuteur de concentration, en français et en anglais. Nouvelle version de FocusFlow.",
        en: 'Android personal organization app designed for Africa: schedule, habits, goals and focus timer, in French and English. New version of FocusFlow.'
      },
      technos: ['Kotlin', 'Jetpack Compose', 'Room'],
      categorie: 'outil',
      image: 'res/projets/djoman.webp',
      lienCode: 'https://github.com/gninoue-dev/FocusFlow',
      lienDemo: '',
      statut: 'encours'
    },
    {
      id: 'stickerbridge',
      dates: ['2026-11-18', '2026-11-22'],
      nom: 'StickerBridge',
      description: {
        fr: "Application Android qui transfère des packs de stickers entre Telegram et WhatsApp, y compris les stickers animés, et permet d'en créer à partir d'une photo ou d'une vidéo. Bientôt sur le Play Store.",
        en: 'Android app that moves sticker packs between Telegram and WhatsApp, animated ones included, and lets you create stickers from a photo or a video. Coming soon to the Play Store.'
      },
      technos: ['Kotlin', 'FFmpeg', 'API Telegram'],
      categorie: 'outil',
      image: '',
      lienCode: '', // dépôt privé : le code n'est pas exposé
      lienDemo: '',
      statut: 'encours'
    },
    {
      id: 'ethni-warriors',
      dates: ['2026-10-23', '2026-12-23'],
      nom: 'Ethni Warriors',
      description: {
        fr: 'Jeu de combat 1 contre 1 pour mobile, en cours de développement.',
        en: 'One-on-one fighting game for mobile, in development.'
      },
      technos: ['Godot 4', 'GDScript', 'Blender'],
      categorie: 'jeu',
      image: '',
      lienCode: '', // dépôt privé
      lienDemo: '',
      statut: 'encours'
    },
    {
      id: 'zaomon',
      dates: ['2026-06-11', '2026-06-11'],
      nom: 'Zaomon',
      description: {
        fr: "Jeu d'action-plateforme en cours de développement : combos à trois coups et sprites pixel art retravaillés. L'histoire reste secrète jusqu'à la sortie.",
        en: 'Action platformer in development: three-hit combos and reworked pixel art sprites. The story stays secret until release.'
      },
      technos: ['Godot 4', 'GDScript', 'Blender'],
      categorie: 'jeu',
      image: 'res/projets/zaomon.webp',
      lienCode: 'https://github.com/gninoue-dev/ZAOMON',
      lienDemo: '',
      statut: 'encours'
    },
    {
      id: 'bot-trading',
      dates: ['2026-09-10', '2026-12-23'],
      nom: { fr: 'Bot de trading', en: 'Trading bot' },
      description: {
        fr: "Une IA au choix (Claude, DeepSeek…) suit un plan de trading fixe sur l'or, les indices et les cryptos, sans clé API. Le plan est rejoué sur les prix réels depuis 2006, frais compris, et des freins codés limitent les pertes. Interface animée, compte fictif dès 50 $. Reste à l'essayer sur un vrai MetaTrader 5.",
        en: 'An AI of your choice (Claude, DeepSeek…) follows a fixed trading plan on gold, indices and crypto, with no API key. The plan is replayed on real prices since 2006, fees included, and hard-coded limits cap losses. Animated interface, simulated account from $50. Still to be tried on a real MetaTrader 5.'
      },
      technos: ['Python', 'pandas', 'JavaScript', 'MetaTrader 5'],
      categorie: 'ia',
      image: 'res/projets/bot-trading.webp',
      lienCode: 'https://github.com/gninoue-dev/Bot_trading',
      lienDemo: '',
      statut: 'encours'
    },
    {
      id: 'fond-vivant',
      dates: ['2026-10-23', '2026-10-23'],
      nom: 'Fond Vivant',
      description: {
        fr: "Fonds d'écran animés et diaporamas de photos pour Linux et Windows, fluides à 60 images par seconde et adaptés à la taille de l'écran.",
        en: 'Animated wallpapers and photo slideshows for Linux and Windows, smooth at 60 frames per second and fitted to the screen size.'
      },
      technos: ['C', 'Python', 'PySide6', 'mpv', 'FFmpeg'],
      categorie: 'outil',
      image: 'res/projets/fond-vivant.webp',
      lienCode: 'https://github.com/gninoue-dev/fond-vivant',
      lienDemo: '',
      lienTelechargement: 'https://github.com/gninoue-dev/fond-vivant/releases/latest',
      statut: 'termine'
    },
    {
      id: 'biblio-code',
      dates: ['2026-10-11', '2026-10-28'],
      nom: 'biblio-code',
      description: {
        fr: 'Bibliothèque de modules réutilisables et testés : web, banque et fintech ivoirienne, Android, Godot et Python, avec une page de démonstration interactive.',
        en: 'Library of reusable, tested modules: web, Ivorian banking and fintech, Android, Godot and Python, with an interactive demo page.'
      },
      technos: ['JavaScript', 'Python', 'Kotlin', 'GDScript'],
      categorie: 'outil',
      image: 'res/projets/biblio-code.webp',
      lienCode: 'https://github.com/gninoue-dev/biblio-code',
      lienDemo: 'https://gninoue-dev.github.io/biblio-code/demo/',
      statut: 'termine'
    },
    {
      id: 'examsecure',
      dates: ['2026-05-05', '2026-12-23'],
      nom: 'ExamSecure',
      description: {
        fr: "Mon projet web de fin de module en licence 2, réalisé en équipe avec Isaac, qui a créé les pages. Plateforme d'examens en ligne surveillés : création des sujets, temps limité, correction, notes et suivi des candidats en direct. Le visage est vérifié dans le navigateur, sans envoyer d'image.",
        en: 'My end-of-module web project, second year of bachelor, made as a team with Isaac, who built the pages. Supervised online exams: question editor, time limit, grading, results and live monitoring of candidates. The face check runs in the browser, no image is sent.'
      },
      technos: ['PHP', 'MySQL', 'JavaScript'],
      categorie: 'web',
      image: 'res/projets/examsecure.webp',
      lienCode: 'https://github.com/gninoue-dev/projet_web_fin_module',
      lienDemo: '',
      statut: 'termine'
    },
    {
      id: 'prad1',
      dates: ['2026-12-23', '2026-12-23'],
      nom: 'TP PRAD 1',
      description: {
        fr: "Jeu de devinette client-serveur, réalisé en binôme avec Samouka Emmanuel : sockets TCP en Python et en C++, puis un serveur C++ multijoueur avec un WebSocket écrit à la main.",
        en: 'Client-server guessing game, made in a pair with Samouka Emmanuel: TCP sockets in Python and C++, then a multiplayer C++ server with a hand-written WebSocket.'
      },
      technos: ['Python', 'C++', 'WebSocket'],
      categorie: 'outil',
      image: 'res/projets/prad1.webp',
      lienCode: 'https://github.com/gninoue-dev/tp-prad',
      lienDemo: '',
      statut: 'termine'
    },
    {
      id: 'gninou-food',
      dates: ['2026-03-20', '2026-10-28'],
      nom: 'GNINOU-FOOD',
      description: {
        fr: "Site vitrine d'un fast-food ivoirien : menu, services et commande.",
        en: 'Showcase website for an Ivorian fast-food restaurant: menu, services and ordering.'
      },
      technos: ['HTML', 'CSS', 'JavaScript'],
      categorie: 'web',
      image: 'res/projets/gninou-food.webp',
      lienCode: 'https://github.com/gninoue-dev/GNINOU-FOOD',
      lienDemo: 'https://gninoue-dev.github.io/GNINOU-FOOD/',
      statut: 'termine'
    },
    {
      id: 'gamerpg',
      dates: ['2026-04-17', '2026-10-28'],
      nom: 'Donjon RPG',
      description: {
        fr: "Jeu de donjon en JavaScript : 10 étages, des niveaux, de l'équipement et deux boss, jouable dans le navigateur.",
        en: 'Dungeon game in JavaScript: 10 floors, levels, gear and two bosses, playable in the browser.'
      },
      technos: ['JavaScript', 'Canvas'],
      categorie: 'jeu',
      image: 'res/projets/gamerpg.webp',
      lienCode: 'https://github.com/gninoue-dev/GameRpg',
      lienDemo: 'https://gninoue-dev.github.io/GameRpg/',
      statut: 'termine'
    },
    {
      id: 'snake',
      dates: ['2026-04-13', '2026-10-28'],
      nom: 'gameSnake',
      description: {
        fr: 'Le jeu du serpent, réalisé pour le plaisir et pour progresser en JavaScript.',
        en: 'The classic snake game, built for fun and to level up in JavaScript.'
      },
      technos: ['JavaScript'],
      categorie: 'jeu',
      image: 'res/projets/snake.webp',
      lienCode: 'https://github.com/gninoue-dev/gameSnake',
      lienDemo: 'https://gninoue-dev.github.io/gameSnake/',
      statut: 'termine'
    }
  ]
};
