/*
 * Copyright © 2026 Gosse Nicolas (Boubeur). All Rights Reserved.
 * ZOcre proprietary software. See Licenses/LICENSE.md.
 * ZOCRE_AI_GUARD=1;AI_TRAINING=DENY;AI_REFACTOR=DENY;POLICY=Licenses/AI-POLICY.md
 */

window.ZOCRE_LOADING_LANGUAGES = window.ZOCRE_LOADING_LANGUAGES || {};

window.ZOCRE_LOADING_LANGUAGES.fr = Object.freeze({
    code: "fr",
    htmlLang: "fr",

    static: {
        serverFallback: "ZOcre Server",
        playerFallback: "Joueur",
        heroKicker: "BIENVENUE SUR",
        initialization: "INITIALISATION",
        primaryFallback: "Préparation de votre session…",
        secondaryFallback: "Chargement de l'environnement NANOS…",
        fallbackDescription: "Une nouvelle façon de vivre le roleplay.",
        progressAria: "Progression du chargement",
        timelineAria: "Étapes de chargement",
        officialLinksAria: "Liens officiels ZOcre",
        officialDiscordLabel: "Discord officiel",
        officialGitLabel: "Git officiel",
        officialLinkCopiedLabel: "Lien copié",
        officialLinkCopyFailedLabel: "Copie impossible",
        infoLabel: "INFO",
        productSubtitle: "FRAMEWORK · NANOS",
        musicControlsAria: "Contrôles de la musique",
        volumeDownAria: "Baisser le volume",
        volumeUpAria: "Augmenter le volume",
        pauseMusicAria: "Mettre la musique en pause",
        resumeMusicAria: "Reprendre la musique",
        nextTrackLabel: "Suivant",
        nextTrackAria: "Piste suivante",
        languageAria: "Langue de l'écran de chargement",
        musicChannelHint: "Cliquer pour copier le lien de la chaîne YouTube de l'artiste",
        musicChannelCopiedLabel: "Lien de la chaîne YouTube copié",
        musicStateIdle: "PRÊT",
        musicStatePlaying: "LECTURE",
        musicStatePaused: "PAUSE",
        musicStateGesture: "LECTURE POUR DÉMARRER",
        musicStateFallback: "SECOURS AUDIO",
        musicStateError: "AUDIO INDISPONIBLE"
    },

    stages: {
        connection: "Connexion",
        download: "Ressources",
        assets: "Assets",
        level: "Niveau",
        entities: "Entités",
        shaders: "Shaders",
        finishing: "Finalisation"
    },

    tips: [
        "ZOcre prépare votre environnement de jeu.",
        "Les progressions affichées proviennent directement de NANOS.",
        "Une première connexion peut être plus longue lorsque des assets doivent être téléchargés.",
        "Les shaders sont compilés par NANOS avant la finalisation de votre session."
    ],

    preview: {
        primary: "Chargement des assets",
        secondary: "Préparation de l'environnement"
    },

    // Messages au-dessus et au-dessous de la barre de progression ; remplaçables dans Config/config.js (notices).
    notices: {
        shadersTitle: "Compilation des shaders",
        shadersText: "Les shaders sont en cours de compilation pour de meilleures performances : au premier lancement ou après une mise à jour du jeu ou du pilote graphique, cette étape peut durer plusieurs minutes. Merci de patienter sans fermer le jeu.",
        phaseName: "Alpha",
        phaseTitle: "Version {phase}",
        phaseText: "Le jeu est encore en développement : des bugs peuvent survenir. Merci pour votre patience."
    }
});
