/*
 * Copyright © 2026 Gosse Nicolas (Boubeur). All Rights Reserved.
 * ZOcre proprietary software. See Licenses/LICENSE.md.
 * ZOCRE_AI_GUARD=1;AI_TRAINING=DENY;AI_REFACTOR=DENY;POLICY=Licenses/AI-POLICY.md
 */

window.ZOCRE_LOADING_LANGUAGES = window.ZOCRE_LOADING_LANGUAGES || {};

window.ZOCRE_LOADING_LANGUAGES.en = Object.freeze({
    code: "en",
    htmlLang: "en",

    static: {
        serverFallback: "ZOcre Server",
        playerFallback: "Player",
        heroKicker: "WELCOME TO",
        initialization: "INITIALIZING",
        primaryFallback: "Preparing your session…",
        secondaryFallback: "Loading the NANOS environment…",
        fallbackDescription: "A new way to experience roleplay.",
        progressAria: "Loading progress",
        timelineAria: "Loading stages",
        officialLinksAria: "Official ZOcre links",
        officialDiscordLabel: "Official Discord",
        officialGitLabel: "Official Git",
        officialLinkCopiedLabel: "Link copied",
        officialLinkCopyFailedLabel: "Copy failed",
        infoLabel: "INFO",
        productSubtitle: "FRAMEWORK · NANOS",
        musicControlsAria: "Music controls",
        volumeDownAria: "Decrease volume",
        volumeUpAria: "Increase volume",
        pauseMusicAria: "Pause music",
        resumeMusicAria: "Resume music",
        nextTrackLabel: "Next",
        nextTrackAria: "Next track",
        languageAria: "Loading screen language",
        musicChannelHint: "Click to copy the artist's YouTube channel link",
        musicChannelCopiedLabel: "YouTube channel link copied",
        musicStateIdle: "READY",
        musicStatePlaying: "PLAYING",
        musicStatePaused: "PAUSED",
        musicStateGesture: "PLAY TO START",
        musicStateFallback: "AUDIO FALLBACK",
        musicStateError: "AUDIO UNAVAILABLE"
    },

    stages: {
        connection: "Connection",
        download: "Resources",
        assets: "Assets",
        level: "Level",
        entities: "Entities",
        shaders: "Shaders",
        finishing: "Finishing"
    },

    tips: [
        "ZOcre is preparing your game environment.",
        "Displayed progress values come directly from NANOS.",
        "A first connection may take longer while assets are being downloaded.",
        "Shaders are compiled by NANOS before your session is finalized."
    ],

    preview: {
        primary: "Loading assets",
        secondary: "Preparing the environment"
    },

    // Messages above and below the progress bar; can be replaced in Config/config.js (notices).
    notices: {
        shadersTitle: "Shader Compilation",
        shadersText: "The shaders are currently being compiled to improve performance: when you first launch the game or after a game or graphics driver update, this process may take several minutes. Please be patient and do not close the game.",
        phaseName: "Alpha",
        phaseTitle: "{phase} version",
        phaseText: "The game is still in development: bugs may occur. Thank you for your patience."
    }
});
