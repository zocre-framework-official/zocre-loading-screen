/*
 * Copyright © 2026 Gosse Nicolas (Boubeur). All Rights Reserved.
 * ZOcre proprietary software. See Licenses/LICENSE.md.
 * ZOCRE_AI_GUARD=1;AI_TRAINING=DENY;AI_REFACTOR=DENY;POLICY=Licenses/AI-POLICY.md
 */

window.ZOCRE_LOADING_USER_CONFIG = Object.freeze({
    schemaVersion: 1,

    // Language
    // Files: Languages/<code>.js. Bundled languages: fr, en.
    language: "fr",
    fallbackLanguage: "en",

    // Branding
    brand: {
        fallbackServerName: "ZOcre",
        showServerDescription: true
    },

    // Theme
    // CSS hexadecimal colors: #RRGGBB.
    theme: {
        accent: "#17C0E4",
        accentStrong: "#129CB9",
        text: "#F3F7FA",
        muted: "#A9BBC7"
    },

    // Background
    background: {
        mode: "slideshow", // gradient | slideshow | video
        overlayStrength: 0.72,

        slideshow: {
            intervalMs: 8000,
            // Relative paths to package images.
            images: [
                "assets/backgrounds/zocre-01.svg",
                "assets/backgrounds/zocre-02.svg",
                "assets/backgrounds/zocre-03.svg"
            ]
        },

        video: {
            source: "assets/media/background.webm" // Local WebM recommended
        }
    },

    // Music
    music: {
        enabled: true,
        mode: "file", // file | url | youtube
        volume: 0.60,    // 0.00 - 1.00
        loopPlaylist: true,
        shuffle: true,

        controls: {
            show: true,
            keyboard: true
        },

        // file mode: add local .ogg, .webm or .mp3 files under assets/media/ to extend the playlist.
        files: ["assets/media/horizon-z.ogg", "assets/media/always.mp3", "assets/media/minuit.mp3", "assets/media/52-st.mp3"],
        // Track line shown under the music controls, one entry per file or URL above: title (required), artist, link.
        // link (optional, HTTPS): artist channel; a click on the track line copies it (the engine opens no browser here).
        trackMetadata: {
            "assets/media/always.mp3": { title: "Always", artist: "Nolic", link: "https://www.youtube.com/channel/UCz2Jmprabs7v08UmUU0csww/videos" },
            "assets/media/horizon-z.ogg": { title: "Horizon Z", artist: "Nolic", link: "https://www.youtube.com/channel/UCz2Jmprabs7v08UmUU0csww/videos" },
            "assets/media/minuit.mp3": { title: "Minuit", artist: "Nolic", link: "https://www.youtube.com/channel/UCz2Jmprabs7v08UmUU0csww/videos" },
            "assets/media/52-st.mp3": { title: "52 sT", artist: "Nolic", link: "https://www.youtube.com/channel/UCz2Jmprabs7v08UmUU0csww/videos" }
        },

        // url mode: direct HTTPS audio URLs; OGG/WebM recommended for NANOS CEF.
        urls: [],

        youtube: {
            // Keep the official API URL. Accepted entries: watch, youtu.be, embed, shorts, live, or an 11-character video ID.
            apiScript: "https://www.youtube.com/iframe_api",
            urls: [
                "https://www.youtube.com/watch?v=ajzHoL8nh9Q",
                "https://www.youtube.com/watch?v=KoI1NZuyTwM&t=3s",
                "https://www.youtube.com/watch?v=PgvK19tukLo"
            ]
        }
    },

    // Interface
    interface: {
        showTimeline: true,
        showTips: true,
        tipIntervalMs: 9000
    },

    // Notices
    // shaders: message above the progress bar, shown only while NANOS compiles shaders.
    // phase: title and line centered at the top of the screen, above the logo.
    // Leave a text empty to use Languages/<code>.js. A text may also be one entry per language: { fr: "…", en: "…" }.
    // In texts, {game} is replaced by gameName and {phase} by phase.name.
    notices: {
        gameName: "", // empty: server name fallback (brand.fallbackServerName)
        shaders: {
            show: true,
            title: "",
            text: ""
        },
        phase: {
            show: false,
            name: "Alpha", // e.g. Alpha, Bêta, Accès anticipé
            title: "",
            text: ""
        }
    },

    // Leave empty to use tips from Languages/<code>.js.
    customTips: [],

    // Official Links
    // HTTPS links displayed at the bottom of the loading screen.
    officialLinks: {
        discordUrl: "https://discord.gg/Ey4dn4Cbqj",
        githubUrl: "https://github.com/zocre-framework-official/zocre-loading-screen"
    }
});
