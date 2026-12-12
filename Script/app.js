/*
 * Copyright © 2026 Gosse Nicolas (Boubeur). All Rights Reserved.
 * ZOcre proprietary software. See Licenses/LICENSE.md.
 * ZOCRE_AI_GUARD=1;AI_TRAINING=DENY;AI_REFACTOR=DENY;POLICY=Licenses/AI-POLICY.md
 */

(() => {
    "use strict";

    const config = window.ZOCRE_LOADING_CONFIG || {};

    // NANOS 1.174.1+ opens the loading screen as a local file (file://): fetch() cannot
    // read local files there, and YouTube refuses to play without an HTTP referrer
    // (error 153). Older NANOS served it over HTTP, where both work.
    const IS_LOCAL_FILE_PAGE = window.location.protocol === "file:";

    const INTERNAL_FALLBACK = Object.freeze({
        code: "en",
        htmlLang: "en",
        static: Object.freeze({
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
            musicStateIdle: "READY",
            musicStatePlaying: "PLAYING",
            musicStatePaused: "PAUSED",
            musicStateGesture: "PLAY TO START",
            musicStateFallback: "AUDIO FALLBACK",
            musicStateError: "AUDIO UNAVAILABLE"
        }),
        stages: Object.freeze({
            connection: "Connection",
            download: "Resources",
            assets: "Assets",
            level: "Level",
            entities: "Entities",
            shaders: "Shaders",
            finishing: "Finishing"
        }),
        tips: Object.freeze([
            "ZOcre is preparing your game environment."
        ]),
        preview: Object.freeze({
            primary: "Loading assets",
            secondary: "Preparing the environment"
        }),
        notices: Object.freeze({
            shadersTitle: "Shader Compilation",
            shadersText: "The shaders are currently being compiled to improve performance: when you first launch the game or after a game or graphics driver update, this process may take several minutes. Please be patient and do not close the game.",
            phaseName: "Alpha",
            phaseTitle: "{phase} version",
            phaseText: "The game is still in development: bugs may occur. Thank you for your patience."
        })
    });

    // Order of EClientLoadingStage in the NANOS 1.174.1 client. NANOS also sends the
    // stage name (8th UpdateScreen argument, since 1.172.0): the name is authoritative,
    // the number is only a fallback because NANOS renumbers when it adds a stage.
    const NANOS_STAGE_ORDER = Object.freeze([
        "None",
        "Connecting",
        "Held",
        "Fetching",
        "Validating",
        "Downloading",
        "FetchingLoadedAssets",
        "LoadingAssets",
        "LoadingLevel",
        "LoadingEntities",
        "CompilingShaders",
        "Finishing"
    ]);

    const stageDefinitions = Object.freeze([
        { key: "connection", stages: Object.freeze(["Connecting", "Held", "Fetching", "Validating"]) },
        { key: "download", stages: Object.freeze(["Downloading"]) },
        { key: "assets", stages: Object.freeze(["FetchingLoadedAssets", "LoadingAssets"]) },
        { key: "level", stages: Object.freeze(["LoadingLevel"]) },
        { key: "entities", stages: Object.freeze(["LoadingEntities"]) },
        { key: "shaders", stages: Object.freeze(["CompilingShaders"]) },
        { key: "finishing", stages: Object.freeze(["Finishing"]) }
    ]);

    const els = {
        brandSubtitle: document.getElementById("brandSubtitle"),
        serverName: document.getElementById("serverName"),
        serverDescription: document.getElementById("serverDescription"),
        heroKicker: document.getElementById("heroKicker"),
        stageName: document.getElementById("stageName"),
        primaryMessage: document.getElementById("primaryMessage"),
        secondaryMessage: document.getElementById("secondaryMessage"),
        overallPercent: document.getElementById("overallPercent"),
        overallTrack: document.getElementById("overallTrack"),
        overallBar: document.getElementById("overallBar"),
        subprogressPercent: document.getElementById("subprogressPercent"),
        stageTimeline: document.getElementById("stageTimeline"),
        tipLabel: document.getElementById("tipLabel"),
        tipText: document.getElementById("tipText"),
        languageSwitch: document.getElementById("languageSwitch"),
        shaderNotice: document.getElementById("shaderNotice"),
        shaderNoticeTitle: document.getElementById("shaderNoticeTitle"),
        shaderNoticeText: document.getElementById("shaderNoticeText"),
        phaseNotice: document.getElementById("phaseNotice"),
        phaseNoticeTitle: document.getElementById("phaseNoticeTitle"),
        phaseNoticeText: document.getElementById("phaseNoticeText"),
        backgroundA: document.getElementById("backgroundA"),
        backgroundB: document.getElementById("backgroundB"),
        backgroundVideo: document.getElementById("backgroundVideo"),
        loadingMusic: document.getElementById("loadingMusic"),
        youtubeMusic: document.getElementById("youtubeMusic"),
        audioControls: document.getElementById("audioControls"),
        volumeDown: document.getElementById("volumeDown"),
        volumeUp: document.getElementById("volumeUp"),
        volumeValue: document.getElementById("volumeValue"),
        audioState: document.getElementById("audioState"),
        musicToggle: document.getElementById("musicToggle"),
        musicNext: document.getElementById("musicNext"),
        musicNextLabel: document.getElementById("musicNextLabel"),
        musicTrack: document.getElementById("musicTrack"),
        musicTrackLabel: document.getElementById("musicTrackLabel"),
        musicTrackRepeat: document.getElementById("musicTrackRepeat"),
        officialLinks: document.getElementById("officialLinks"),
        officialDiscordLink: document.getElementById("officialDiscordLink"),
        officialGitLink: document.getElementById("officialGitLink")
    };

    const stageItems = new Map(
        Array.from(document.querySelectorAll("[data-stage-key]"))
            .map((element) => [element.dataset.stageKey, element])
    );

    const state = {
        stageName: null,
        stageGroupIndex: -1,
        overallRatio: 0,
        lastStageSample: null,
        backgroundIndex: 0,
        activeBackgroundLayer: "A",
        tipIndex: 0,
        musicIndex: 0,
        musicVolume: 0.60,
        musicPaused: false,
        musicStarted: false,
        musicAwaitingGesture: false,
        musicStatus: "idle",
        musicStatusDetail: "",
        activeMusicMode: "",
        youtubeFallbackStarted: false,
        youtubePlaybackConfirmed: false,
        youtubeIndex: 0,
        youtubeErrorCount: 0,
        youtubeFallbackTimer: null,
        menuMusicStopTimer: null,
        menuMusicStopAttempts: 0,
        builtInMenuMusicStopped: false,
        audioTeardownPrepared: false,
        localAudioObjectUrl: "",
        audioPlaylistLocalFiles: false,
        nextMusicTrack: null,
        musicTrackChanging: false,
        musicTrackSource: "",
        musicTrackMusic: null,
        musicTrackLink: "",
        musicTrackFeedbackTimer: null,
        languageRequestId: 0,
        youtubeApiPromise: null,
        youtubePlayer: null,
        pendingLoadingUpdate: null,
        lastLoadingUpdate: null,
        loadingFrameScheduled: false,
        officialLinkFeedbackTimer: null,
        language: INTERNAL_FALLBACK
    };

    function clamp01(value) {
        if (!Number.isFinite(value)) return 0;
        return Math.max(0, Math.min(1, value));
    }

    function ratio(current, total) {
        const numeric = (value) => (typeof value === "number"
            || (typeof value === "string" && value.trim() !== "")) ? Number(value) : NaN;
        const currentNumber = numeric(current);
        const totalNumber = numeric(total);
        if (!Number.isFinite(currentNumber) || !Number.isFinite(totalNumber)
            || totalNumber <= 0 || currentNumber < 0 || currentNumber > totalNumber) return null;
        return currentNumber / totalNumber;
    }

    function percentage(value) {
        return Math.floor(clamp01(value) * 100);
    }

    function normalizeLanguageCode(value, fallback) {
        const raw = String(value || "").trim().toLowerCase();
        if (/^[a-z]{2}(?:-[a-z0-9]{2,8})?$/.test(raw)) return raw;
        return fallback;
    }

    function getLanguageRegistry() {
        window.ZOCRE_LOADING_LANGUAGES = window.ZOCRE_LOADING_LANGUAGES || {};
        return window.ZOCRE_LOADING_LANGUAGES;
    }

    function loadLanguageScript(code) {
        const registry = getLanguageRegistry();
        if (registry[code]) return Promise.resolve(registry[code]);

        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = `Languages/${encodeURIComponent(code)}.js`;
            script.async = true;

            script.onload = () => {
                const loaded = getLanguageRegistry()[code];
                if (loaded) {
                    resolve(loaded);
                    return;
                }

                reject(new Error(`Language pack did not register: ${code}`));
            };

            script.onerror = () => reject(new Error(`Unable to load language pack: ${code}`));
            document.head.appendChild(script);
        });
    }

    // Choix du joueur fait avec les drapeaux, gardé d'une connexion à l'autre.
    const LANGUAGE_STORAGE_KEY = "zocre.loading.language";

    function readStoredLanguage() {
        try {
            return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) || "";
        } catch (_) {
            return "";
        }
    }

    function storeLanguage(code) {
        try {
            window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
        } catch (_) {}
    }

    async function resolveLanguage(preferredCode = "") {
        const fallbackCode = normalizeLanguageCode(config.fallbackLanguage, "en");
        const requestedCode = normalizeLanguageCode(preferredCode || config.language, fallbackCode);

        try {
            return await loadLanguageScript(requestedCode);
        } catch (requestedError) {
            if (config.debug) {
                console.warn("[ZOcre Loading] Requested language unavailable", requestedCode, requestedError);
            }
        }

        if (fallbackCode !== requestedCode) {
            try {
                return await loadLanguageScript(fallbackCode);
            } catch (fallbackError) {
                if (config.debug) {
                    console.warn("[ZOcre Loading] Fallback language unavailable", fallbackCode, fallbackError);
                }
            }
        }

        return INTERNAL_FALLBACK;
    }

    function getNested(source, path) {
        let cursor = source;

        for (const key of path.split(".")) {
            if (!cursor || typeof cursor !== "object" || !(key in cursor)) return undefined;
            cursor = cursor[key];
        }

        return cursor;
    }

    function text(path, fallback = "") {
        const value = getNested(state.language, path);
        return typeof value === "string" && value.length > 0 ? value : fallback;
    }

    // Messages du moteur : UpdateScreen les envoie déjà traduits dans la langue du jeu, sans clé de traduction.
    // Le texte reçu est reconnu avec les modèles du client (Script/nanos-messages.js) puis réécrit dans la langue de l'écran.
    const NUMERIC_PLACEHOLDERS = new Set(["Current", "Total", "Speed", "Count", "NumAssets", "Seconds", "NumFiles", "Size", "Max"]);
    const ENGINE_NUMBER = "\\d(?:[\\d.,'\\s]*\\d)?(?:[\\u00a0\\u202f ]?\\p{L}{1,5})?";
    const engineText = { catalog: undefined, detected: "", cache: new Map(), separators: new Map(), plurals: new Map() };

    function escapeRegExp(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function parseEngineTemplate(template) {
        const parts = [];
        const placeholder = /\{(\w+)\}(?:\|plural\(([^)]*)\))?/g;
        let last = 0;
        let match;

        while ((match = placeholder.exec(template))) {
            if (match.index > last) parts.push({ literal: template.slice(last, match.index) });

            if (match[2] === undefined) {
                parts.push({ name: match[1] });
            } else {
                const forms = {};
                match[2].split(",").forEach((entry) => {
                    const cut = entry.indexOf("=");
                    if (cut > 0) forms[entry.slice(0, cut).trim()] = entry.slice(cut + 1).trim();
                });
                parts.push({ name: match[1], forms });
            }

            last = placeholder.lastIndex;
        }

        if (last < template.length) parts.push({ literal: template.slice(last) });
        return parts;
    }

    function compileEngineTemplate(parts) {
        const groups = [];
        let source = "";
        let literalLength = 0;

        parts.forEach((part, index) => {
            if (part.literal !== undefined) {
                source += escapeRegExp(part.literal);
                literalLength += part.literal.length;
            } else if (part.forms) {
                const words = [...new Set(Object.values(part.forms))].filter(Boolean).sort((a, b) => b.length - a.length);
                source += `(${words.map(escapeRegExp).join("|")})`;
                groups.push(part);
            } else {
                const isLast = index === parts.length - 1;
                source += NUMERIC_PLACEHOLDERS.has(part.name) ? `(${ENGINE_NUMBER})` : (isLast ? "(.+)" : "(.+?)");
                groups.push(part);
            }
        });

        // Un modèle ne se reconnaît pas au milieu d'un mot, d'un nombre ou d'un nom de fichier.
        const edge = (part, test) => part.literal === undefined || test.test(part.literal);
        const before = edge(parts[0], /^[\p{L}\p{N}]/u) ? "(?<![\\p{L}\\p{N}_\\-/\\\\.])" : "";
        const after = edge(parts[parts.length - 1], /[\p{L}\p{N}]$/u) ? "(?![\\p{L}\\p{N}_\\-/\\\\])" : "";
        return { regex: new RegExp(before + source + after, "giu"), groups, literalLength };
    }

    function getEngineCatalog() {
        if (engineText.catalog !== undefined) return engineText.catalog;
        engineText.catalog = null;

        const data = window.ZOCRE_NANOS_MESSAGES;
        if (!Array.isArray(data?.langues) || !Array.isArray(data?.messages)) return null;

        try {
            const byLanguage = new Map(data.langues.map((language) => [language, []]));
            data.messages.forEach((row) => {
                const parsed = row.map((template) => (typeof template === "string" && template ? parseEngineTemplate(template) : null));
                data.langues.forEach((language, column) => {
                    if (parsed[column]) byLanguage.get(language).push({ ...compileEngineTemplate(parsed[column]), row: parsed });
                });
            });
            engineText.catalog = { languages: data.langues, byLanguage };
        } catch (error) {
            if (config.debug) console.warn("[ZOcre Loading] Engine message catalog unavailable", error);
        }

        return engineText.catalog;
    }

    // Recherche des modèles d'une langue dans le message : les plus précis d'abord, sans chevauchement.
    function scoreEngineLanguage(catalog, language, message) {
        const found = [];
        catalog.byLanguage.get(language).forEach((entry) => {
            for (const match of message.matchAll(entry.regex)) {
                found.push({ entry, match, start: match.index, end: match.index + match[0].length });
            }
        });

        found.sort((a, b) => (b.entry.literalLength - a.entry.literalLength)
            || ((b.end - b.start) - (a.end - a.start)) || (a.start - b.start));

        const matches = [];
        found.forEach((candidate) => {
            if (matches.every((other) => candidate.end <= other.start || candidate.start >= other.end)) matches.push(candidate);
        });

        matches.sort((a, b) => a.start - b.start);
        return { language, matches, score: matches.reduce((sum, item) => sum + item.entry.literalLength, 0) };
    }

    function detectEngineLanguage(catalog, message) {
        if (engineText.detected) {
            const known = scoreEngineLanguage(catalog, engineText.detected, message);
            if (known.score > 0) return { ...known, candidates: [known.language] };
        }

        const results = catalog.languages.map((language) => scoreEngineLanguage(catalog, language, message))
            .filter((result) => result.score > 0)
            .sort((a, b) => b.score - a.score);
        if (!results.length) return null;

        // La langue du jeu ne change pas pendant un chargement : elle n'est retenue que si elle l'emporte nettement.
        const best = results.filter((result) => result.score === results[0].score);
        if ((results[1]?.score ?? 0) * 2 <= results[0].score) engineText.detected = results[0].language;
        const chosen = best.find((result) => result.language === state.language?.code) || best[0];
        const others = best.map((result) => result.language).filter((language) => language !== chosen.language);
        return { ...chosen, candidates: [chosen.language, ...others] };
    }

    function getNumberSeparators(language) {
        const cached = engineText.separators.get(language);
        if (cached) return cached;

        let separators = { group: ",", decimal: "." };
        try {
            const parts = new Intl.NumberFormat(language).formatToParts(12345.6);
            separators = {
                group: parts.find((part) => part.type === "group")?.value || "",
                decimal: parts.find((part) => part.type === "decimal")?.value || "."
            };
        } catch (_) {}

        engineText.separators.set(language, separators);
        return separators;
    }

    // Certaines langues du client reprennent le texte anglais avec leurs propres séparateurs : on garde la lecture
    // cohérente (un séparateur de milliers est toujours suivi de trois chiffres, « 44,4 » est donc une décimale).
    function parseEngineNumber(raw, languages) {
        const parts = /^([\d.,'\s]*\d)(\s?\p{L}*)$/u.exec(raw);
        if (!parts) return null;

        for (const language of languages) {
            const { group, decimal } = getNumberSeparators(language);
            const groupIsSpace = /^\s$/.test(group);
            const [integer, fraction = "", extra] = parts[1].replace(/'/g, "").replace(/\s/g, groupIsSpace ? group : "").split(decimal);
            const groups = group ? integer.split(group) : [integer];

            if (extra !== undefined || !/^\d*$/.test(fraction)
                || groups.some((digits, index) => !/^\d+$/.test(digits) || (index > 0 && digits.length !== 3))) continue;

            return { value: Number(groups.join("") + (fraction ? `.${fraction}` : "")), decimals: fraction.length, unit: parts[2] };
        }

        return null;
    }

    function formatEngineNumber(number, language) {
        try {
            return new Intl.NumberFormat(language, {
                minimumFractionDigits: number.decimals,
                maximumFractionDigits: number.decimals
            }).format(number.value) + number.unit;
        } catch (_) {
            return number.value.toFixed(number.decimals) + number.unit;
        }
    }

    function pluralCategory(language, value) {
        try {
            if (!engineText.plurals.has(language)) engineText.plurals.set(language, new Intl.PluralRules(language));
            return engineText.plurals.get(language).select(value);
        } catch (_) {
            return value === 1 ? "one" : "other";
        }
    }

    function renderEngineSegment(item, sourceLanguages, targetLanguage, targetParts) {
        const values = new Map();
        item.entry.groups.forEach((part, index) => {
            const raw = item.match[index + 1];
            const value = values.get(part.name) || {};

            if (part.forms) {
                value.category = value.category
                    || Object.keys(part.forms).find((key) => part.forms[key].toLowerCase() === raw.toLowerCase());
            } else if (value.text === undefined) {
                value.text = raw;
                value.number = NUMERIC_PLACEHOLDERS.has(part.name) ? parseEngineNumber(raw, sourceLanguages) : null;
            }

            values.set(part.name, value);
        });

        let output = "";
        for (const part of targetParts) {
            if (part.literal !== undefined) {
                output += part.literal;
                continue;
            }

            const value = values.get(part.name);
            if (part.forms) {
                const number = value?.number?.value;
                const category = Number.isFinite(number) ? pluralCategory(targetLanguage, number) : (value?.category || "other");
                output += part.forms[category] ?? part.forms.other ?? "";
                continue;
            }

            if (value?.text === undefined) return item.match[0];
            output += value.number ? formatEngineNumber(value.number, targetLanguage) : value.text;
        }

        return output;
    }

    function translateEngineMessage(catalog, message, targetLanguage) {
        const source = detectEngineLanguage(catalog, message);
        if (!source || source.language === targetLanguage) return message;

        const targetColumn = catalog.languages.indexOf(targetLanguage);
        let output = "";
        let cursor = 0;

        source.matches.forEach((item) => {
            const targetParts = item.entry.row[targetColumn];
            output += message.slice(cursor, item.start);
            output += targetParts ? renderEngineSegment(item, source.candidates, targetLanguage, targetParts) : item.match[0];
            cursor = item.end;
        });

        return output + message.slice(cursor);
    }

    function localizeEngineMessage(message) {
        const catalog = getEngineCatalog();
        const target = state.language?.code;
        if (typeof message !== "string" || !message.trim() || !catalog?.languages.includes(target)) return message;

        const key = `${target}\u0000${message}`;
        const cached = engineText.cache.get(key);
        if (cached !== undefined) return cached;

        let result = message;
        try {
            result = translateEngineMessage(catalog, message, target);
        } catch (error) {
            if (config.debug) console.warn("[ZOcre Loading] Engine message not translated", message, error);
        }

        if (engineText.cache.size >= 200) engineText.cache.clear();
        engineText.cache.set(key, result);
        return result;
    }

    function getConfiguredMusicVolume() {
        const value = Number(config.music?.volume);
        return Number.isFinite(value) ? clamp01(value) : 0.60;
    }

    function getMusicVolumeStep() {
        const value = Number(config.music?.controls?.volumeStep);
        return Number.isFinite(value) && value > 0 ? Math.min(0.25, value) : 0.05;
    }

    function setAudioStatus(status, detail = "", level = "info") {
        const normalizedStatus = String(status || "idle");
        const normalizedDetail = String(detail || "");
        const changed = state.musicStatus !== normalizedStatus
            || state.musicStatusDetail !== normalizedDetail;

        state.musicStatus = normalizedStatus;
        state.musicStatusDetail = normalizedDetail;

        const labels = {
            idle: text("static.musicStateIdle", "READY"),
            playing: text("static.musicStatePlaying", "PLAYING"),
            paused: text("static.musicStatePaused", "PAUSED"),
            gesture: text("static.musicStateGesture", "PLAY TO START"),
            fallback: text("static.musicStateFallback", "AUDIO FALLBACK"),
            error: text("static.musicStateError", "AUDIO UNAVAILABLE")
        };

        if (els.audioState) {
            const showStatus = config.music?.controls?.showStatus !== false;
            els.audioState.hidden = !showStatus;
            els.audioState.textContent = labels[normalizedStatus] || normalizedStatus.toUpperCase();
            els.audioState.dataset.level = level;
            els.audioState.title = normalizedDetail;
        }

        window.ZOCRE_LOADING_DIAGNOSTICS = Object.freeze({
            audio: Object.freeze({
                status: normalizedStatus,
                detail: normalizedDetail,
                mode: state.activeMusicMode,
                started: state.musicStarted,
                paused: state.musicPaused,
                awaitingGesture: state.musicAwaitingGesture,
                volume: state.musicVolume
            })
        });

        if (changed) {
            const logger = level === "error" ? console.error
                : level === "warning" ? console.warn
                : console.info;
            logger("[ZOcre Loading][Audio]", normalizedStatus, normalizedDetail);
        }
    }

    function markMusicStarted(mode) {
        state.activeMusicMode = mode;
        state.musicStarted = true;
        state.musicAwaitingGesture = false;
        state.musicPaused = false;
        setAudioStatus("playing", mode);
        updateMusicControls();
    }

    function requestMusicGesture(reason) {
        state.musicAwaitingGesture = true;
        state.musicPaused = false;
        setAudioStatus("gesture", reason, "warning");
        updateMusicControls();
    }

    function resumeMusicFromGesture() {
        state.musicPaused = false;

        if (state.activeMusicMode === "audio") {
            const result = els.loadingMusic?.play?.();
            result?.catch?.(() => requestMusicGesture("html-audio-autoplay-blocked"));
            return;
        }

        if (state.activeMusicMode === "youtube") {
            try {
                state.youtubePlayer?.playVideo?.();
            } catch (_) {
                requestMusicGesture("youtube-playback-not-ready");
            }
            return;
        }

        void configureMusic();
    }

    function updateMusicControls() {
        if (els.volumeValue) {
            els.volumeValue.textContent = `${Math.round(state.musicVolume * 100)}%`;
        }

        if (els.musicToggle) {
            const shouldResume = state.musicPaused
                || state.musicAwaitingGesture;
            const label = shouldResume
                ? text("static.resumeMusicAria", "Resume music")
                : text("static.pauseMusicAria", "Pause music");
            els.musicToggle.textContent = shouldResume ? "▶" : "Ⅱ";
            els.musicToggle.setAttribute("aria-label", label);
            els.musicToggle.title = label;
        }

        if (els.musicNext) {
            els.musicNext.disabled = !state.nextMusicTrack || state.musicTrackChanging || state.audioTeardownPrepared;
            const label = text("static.nextTrackAria", "Next track");
            els.musicNext.setAttribute("aria-label", label);
            els.musicNext.title = label;
            if (els.musicNextLabel) els.musicNextLabel.textContent = text("static.nextTrackLabel", "Next");
        }

        if (els.volumeDown) {
            const label = text("static.volumeDownAria", "Decrease volume");
            els.volumeDown.setAttribute("aria-label", label);
            els.volumeDown.title = label;
        }

        if (els.volumeUp) {
            const label = text("static.volumeUpAria", "Increase volume");
            els.volumeUp.setAttribute("aria-label", label);
            els.volumeUp.title = label;
        }

        if (els.audioControls) {
            els.audioControls.setAttribute("aria-label", text("static.musicControlsAria", "Music controls"));
        }

    }

    function setMusicVolume(value) {
        state.musicVolume = clamp01(value);

        if (els.loadingMusic) {
            els.loadingMusic.volume = state.musicVolume;
        }

        try {
            state.youtubePlayer?.setVolume?.(Math.round(state.musicVolume * 100));
        } catch (_) {}

        updateMusicControls();
    }

    function setMusicPaused(paused) {
        if (config.music?.enabled === false) return;

        state.musicPaused = Boolean(paused);

        if (state.musicPaused) {
            els.loadingMusic?.pause?.();
            try { state.youtubePlayer?.pauseVideo?.(); } catch (_) {}
            setAudioStatus("paused", state.activeMusicMode);
        } else {
            resumeMusicFromGesture();
        }

        updateMusicControls();
    }

    function toggleMusicPause() {
        if (state.musicAwaitingGesture) {
            resumeMusicFromGesture();
            updateMusicControls();
            return;
        }

        setMusicPaused(!state.musicPaused);
    }

    function bindMusicControls() {
        state.musicVolume = getConfiguredMusicVolume();

        if (config.music?.enabled === false || config.music?.controls?.show === false) {
            if (els.audioControls) els.audioControls.hidden = true;
            return;
        }

        els.volumeDown?.addEventListener("click", () => {
            setMusicVolume(state.musicVolume - getMusicVolumeStep());
        });

        els.volumeUp?.addEventListener("click", () => {
            setMusicVolume(state.musicVolume + getMusicVolumeStep());
        });

        els.musicToggle?.addEventListener("click", () => {
            toggleMusicPause();
        });

        els.musicTrack?.addEventListener("click", () => {
            void copyMusicTrackLink();
        });

        els.musicTrack?.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
            void copyMusicTrackLink();
        });

        els.musicNext?.addEventListener("click", async () => {
            if (!state.nextMusicTrack || state.musicTrackChanging || state.audioTeardownPrepared) return;
            state.musicTrackChanging = true;
            updateMusicControls();
            try { await state.nextMusicTrack(); }
            finally {
                state.musicTrackChanging = false;
                updateMusicControls();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (config.music?.controls?.keyboard === false || event.repeat) return;

            const tag = String(event.target?.tagName || "").toLowerCase();
            if (["input", "textarea", "select", "button"].includes(tag)) return;

            if (event.code === "ArrowDown") {
                event.preventDefault();
                setMusicVolume(state.musicVolume - getMusicVolumeStep());
                return;
            }

            if (event.code === "ArrowUp") {
                event.preventDefault();
                setMusicVolume(state.musicVolume + getMusicVolumeStep());
            }
        });

        setMusicVolume(state.musicVolume);
    }

    function setProgress(value) {
        const indeterminate = value === null;
        els.overallTrack.classList.toggle("is-indeterminate", indeterminate);

        if (indeterminate) {
            els.overallBar.style.transform = "";
        } else {
            els.overallBar.style.transform = `scaleX(${clamp01(value)})`;
        }
    }

    // Returns the NANOS stage and its place in the timeline, or null for "None" and
    // for a stage this version does not know (a future NANOS stage).
    function resolveStage(stageNumber, stageName) {
        let name = null;

        if (typeof stageName === "string") {
            // A name was sent: it is authoritative, even when this version does not know it.
            if (NANOS_STAGE_ORDER.includes(stageName)) name = stageName;
        } else {
            const number = Number(stageNumber);
            if (Number.isInteger(number)) name = NANOS_STAGE_ORDER[number] || null;
        }

        if (!name || name === "None") return null;

        const groupIndex = stageDefinitions.findIndex((definition) => definition.stages.includes(name));
        if (groupIndex < 0) return null;

        const stages = stageDefinitions[groupIndex].stages;
        return { name, groupIndex, subIndex: stages.indexOf(name), subCount: stages.length };
    }

    // Overall progress over the whole connection: each timeline step has the same
    // share, filled with the real NANOS ratio of the current stage. It never goes
    // back, so the bar does not restart from 0 at every NANOS stage.
    function computeOverallRatio(stage, stageRatio) {
        const withinGroup = (stage.subIndex + (stageRatio ?? 0)) / stage.subCount;
        return (stage.groupIndex + withinGroup) / stageDefinitions.length;
    }

    function formatStageSample(sample) {
        return `${sample.name} #${sample.number} ${sample.progress}/${sample.progressTotal}`
            + ` small ${sample.progressSmall}/${sample.progressSmallTotal}`;
    }

    // One line per stage change, written to the NANOS client log (NanosWorldCore.log,
    // WEBUI lines): the real values NANOS sent, to check the bar against reality.
    function traceStageChange(previous, next) {
        const from = previous ? `${formatStageSample(previous)} -> ` : "";
        console.info(`[ZOcre Loading][Stage] ${from}${formatStageSample(next)}`);
    }

    function getStageLabel(groupIndex) {
        const definition = stageDefinitions[groupIndex];
        if (!definition) return text("static.initialization", "INITIALIZING").toUpperCase();

        const label = state.language?.stages?.[definition.key] || definition.key;
        return String(label).toUpperCase();
    }

    function applyStaticLanguage() {
        document.documentElement.lang = String(state.language.htmlLang || state.language.code || "en");

        if (els.brandSubtitle) {
            els.brandSubtitle.textContent = text("static.productSubtitle", "FRAMEWORK · NANOS");
        }

        if (els.heroKicker) {
            els.heroKicker.textContent = text("static.heroKicker", "WELCOME TO");
        }

        if (els.serverDescription) {
            els.serverDescription.textContent = text("static.fallbackDescription", "");
        }

        if (els.stageName) {
            els.stageName.textContent = text("static.initialization", "INITIALIZING");
        }

        if (els.primaryMessage) {
            els.primaryMessage.textContent = text("static.primaryFallback", "Preparing your session…");
        }

        if (els.secondaryMessage) {
            els.secondaryMessage.textContent = text("static.secondaryFallback", "Loading the NANOS environment…");
        }

        if (els.overallTrack) {
            els.overallTrack.setAttribute("aria-label", text("static.progressAria", "Loading progress"));
        }

        if (els.stageTimeline) {
            els.stageTimeline.setAttribute("aria-label", text("static.timelineAria", "Loading stages"));
        }

        if (els.officialLinks) {
            els.officialLinks.setAttribute("aria-label", text("static.officialLinksAria", "Official ZOcre links"));
        }

        if (els.officialDiscordLink) {
            els.officialDiscordLink.textContent = text("static.officialDiscordLabel", "Official Discord");
        }

        if (els.officialGitLink) {
            els.officialGitLink.textContent = text("static.officialGitLabel", "Official Git");
        }

        if (els.tipLabel) {
            els.tipLabel.textContent = text("static.infoLabel", "INFO");
        }

        stageDefinitions.forEach((definition) => {
            const item = stageItems.get(definition.key);
            const label = item?.querySelector("span");
            const translated = state.language?.stages?.[definition.key];

            if (label && typeof translated === "string" && translated.length > 0) {
                label.textContent = translated;
            }
        });
    }

    function updateTimeline(groupIndex, activeRatio) {
        stageDefinitions.forEach((definition, index) => {
            const item = stageItems.get(definition.key);
            if (!item) return;

            item.classList.remove("is-active", "is-done");

            if (groupIndex > index) {
                item.classList.add("is-done");
                item.removeAttribute("data-progress");
                return;
            }

            if (groupIndex === index) {
                item.classList.add("is-active");

                if (activeRatio !== null) {
                    item.dataset.progress = `${percentage(activeRatio)}%`;
                } else {
                    item.dataset.progress = "…";
                }

                return;
            }

            item.removeAttribute("data-progress");
        });
    }

    function updateLoadingScreen(
        message,
        messageSecondary,
        progressSmall,
        progressSmallTotal,
        progress,
        progressTotal,
        currentStage,
        currentStageName
    ) {
        const stage = resolveStage(currentStage, currentStageName);
        const stageRatio = ratio(progress, progressTotal);
        const smallRatio = ratio(progressSmall, progressSmallTotal);

        if (stage) {
            const sample = {
                name: stage.name,
                number: currentStage,
                progress,
                progressTotal,
                progressSmall,
                progressSmallTotal
            };

            if (stage.name !== state.stageName) {
                traceStageChange(state.lastStageSample, sample);
            }

            // Forward: the bar never goes back. If NANOS returns to an earlier stage
            // (a new attempt), the bar follows it so that bar and timeline agree.
            const overall = computeOverallRatio(stage, stageRatio);
            const movedBack = state.stageName !== null
                && NANOS_STAGE_ORDER.indexOf(stage.name) < NANOS_STAGE_ORDER.indexOf(state.stageName);

            state.lastStageSample = sample;
            state.stageName = stage.name;
            state.stageGroupIndex = stage.groupIndex;
            state.overallRatio = movedBack ? overall : Math.max(state.overallRatio, overall);
        }

        if (state.stageName === "Finishing") {
            prepareAudioForUnload();
        }

        const started = state.stageGroupIndex >= 0;

        els.stageName.textContent = getStageLabel(state.stageGroupIndex);
        els.primaryMessage.textContent = localizeEngineMessage(message) || text("static.primaryFallback", "Preparing your session…");
        els.secondaryMessage.textContent = localizeEngineMessage(messageSecondary)
            || text("static.secondaryFallback", "Loading the NANOS environment…");
        els.overallPercent.textContent = started ? `${percentage(state.overallRatio)}%` : "—";
        els.subprogressPercent.textContent = smallRatio === null ? "" : `${percentage(smallRatio)}%`;

        setProgress(started && (state.overallRatio > 0 || stageRatio !== null) ? state.overallRatio : null);
        updateTimeline(state.stageGroupIndex, stage ? stageRatio : null);

        document.body.dataset.stage = state.stageName || "None";
        updateShaderNotice();

        if (config.debug) {
            console.debug("[ZOcre Loading] UpdateScreen", {
                message,
                messageSecondary,
                progressSmall,
                progressSmallTotal,
                progress,
                progressTotal,
                currentStage,
                currentStageName
            });
        }
    }

    function queueLoadingScreenUpdate(...args) {
        state.pendingLoadingUpdate = args;
        if (state.loadingFrameScheduled) return;

        state.loadingFrameScheduled = true;

        window.requestAnimationFrame(() => {
            state.loadingFrameScheduled = false;
            const pending = state.pendingLoadingUpdate;
            state.pendingLoadingUpdate = null;
            if (pending) {
                state.lastLoadingUpdate = pending;
                updateLoadingScreen(...pending);
            }
        });
    }

    function applyLoadingScreenInfo() {
        const info = window.LoadingScreen;
        if (!info?.server) return false;

        const fallbackName = config.brand?.fallbackServerName || "ZOcre";
        const fallbackDescription = text("static.fallbackDescription", "");
        const serverName = info.server.name || fallbackName;

        els.serverName.textContent = serverName;
        els.serverDescription.textContent = info.server.description || fallbackDescription;

        if (config.brand?.showServerDescription === false) {
            els.serverDescription.hidden = true;
        }

        return true;
    }

    function waitForLoadingScreenInfo() {
        if (applyLoadingScreenInfo()) return;

        let attempts = 0;
        const maxAttempts = 40;
        const retryDelayMs = 250;

        function retry() {
            attempts += 1;
            if (applyLoadingScreenInfo() || attempts >= maxAttempts) return;
            window.setTimeout(retry, retryDelayMs);
        }

        window.setTimeout(retry, retryDelayMs);
    }

    function applyTheme() {
        const theme = config.theme || {};
        if (theme.accent) document.documentElement.style.setProperty("--accent", theme.accent);
        if (theme.accentStrong) document.documentElement.style.setProperty("--accent-strong", theme.accentStrong);
        if (theme.text) document.documentElement.style.setProperty("--text", theme.text);
        if (theme.muted) document.documentElement.style.setProperty("--muted", theme.muted);

        const overlayStrength = Number(config.background?.overlayStrength);

        if (Number.isFinite(overlayStrength)) {
            document.documentElement.style.setProperty("--overlay-strength", String(clamp01(overlayStrength)));
        }
    }

    function normalizeLocalPackageAssetPath(value, category, allowedExtensions) {
        const raw = String(value || "").trim().replace(/\\/g, "/");
        if (!raw
            || raw.startsWith("/")
            || raw.startsWith("//")
            || raw.includes("://")
            || raw.includes("?")
            || raw.includes("#")) {
            return "";
        }

        const parts = raw.split("/");
        if (parts.length < 3
            || parts[0] !== "assets"
            || parts[1] !== category
            || parts.some((part) => !part || part === "." || part === "..")) {
            return "";
        }

        const lower = raw.toLowerCase();
        return allowedExtensions.some((extension) => lower.endsWith(extension)) ? raw : "";
    }

    function normalizeBackgroundImagePath(value) {
        return normalizeLocalPackageAssetPath(
            value,
            "backgrounds",
            [".svg", ".png", ".jpg", ".jpeg", ".webp", ".avif"]
        );
    }

    function normalizeBackgroundVideoPath(value) {
        return normalizeLocalPackageAssetPath(value, "media", [".webm"]);
    }

    function setBackgroundImage(layer, source) {
        const safeSource = normalizeBackgroundImagePath(source);
        layer.style.backgroundImage = safeSource ? `url("${safeSource}")` : "none";
    }

    function startSlideshow(images, intervalMs) {
        const sources = Array.isArray(images)
            ? images.map(normalizeBackgroundImagePath).filter(Boolean)
            : [];
        if (sources.length === 0) return;

        setBackgroundImage(els.backgroundA, sources[0]);
        els.backgroundA.classList.add("is-visible");
        document.body.classList.add("has-media-background");

        if (sources.length === 1) return;

        window.setInterval(() => {
            state.backgroundIndex = (state.backgroundIndex + 1) % sources.length;

            const nextLayer = state.activeBackgroundLayer === "A"
                ? els.backgroundB
                : els.backgroundA;

            const currentLayer = state.activeBackgroundLayer === "A"
                ? els.backgroundA
                : els.backgroundB;

            setBackgroundImage(nextLayer, sources[state.backgroundIndex]);
            nextLayer.classList.add("is-visible");
            currentLayer.classList.remove("is-visible");
            state.activeBackgroundLayer = state.activeBackgroundLayer === "A" ? "B" : "A";
        }, Math.max(3000, Number(intervalMs) || 7000));
    }

    function configureBackground() {
        const background = config.background || {};
        const mode = background.mode || "gradient";

        if (mode === "slideshow") {
            startSlideshow(background.slideshow?.images, background.slideshow?.intervalMs);
            return;
        }

        const videoSource = normalizeBackgroundVideoPath(background.video?.source);

        if (mode === "video" && videoSource) {
            els.backgroundVideo.src = videoSource;
            els.backgroundVideo.classList.add("is-visible");
            document.body.classList.add("has-media-background");
            els.backgroundVideo.play()?.catch?.(() => {});
        }
    }

    function resolveTips() {
        const custom = Array.isArray(config.customTips)
            ? config.customTips.filter((value) => typeof value === "string" && value.trim().length > 0)
            : [];

        if (custom.length > 0) return custom;

        return Array.isArray(state.language.tips)
            ? state.language.tips.filter((value) => typeof value === "string" && value.length > 0)
            : [];
    }

    function rotateTips() {
        if (config.interface?.showTips === false) {
            document.querySelector(".tip-line")?.setAttribute("hidden", "");
            return;
        }

        showCurrentTip();

        // Astuces relues à chaque tour : elles suivent la langue choisie avec les drapeaux.
        window.setInterval(() => {
            const count = resolveTips().length;
            if (count < 2) return;
            state.tipIndex = (state.tipIndex + 1) % count;
            els.tipText.classList.add("is-changing");

            window.setTimeout(() => {
                showCurrentTip();
                els.tipText.classList.remove("is-changing");
            }, 160);
        }, Math.max(3500, Number(config.interface?.tipIntervalMs) || 9000));
    }

    function showCurrentTip() {
        if (config.interface?.showTips === false || !els.tipText) return;
        const tips = resolveTips();
        if (tips.length > 0) els.tipText.textContent = tips[state.tipIndex % tips.length];
    }

    function updateLanguageSwitch() {
        if (!els.languageSwitch) return;
        els.languageSwitch.setAttribute("aria-label", text("static.languageAria", "Loading screen language"));
        els.languageSwitch.querySelectorAll("[data-language]").forEach((button) => {
            const active = button.dataset.language === state.language.code;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });
    }

    async function switchLanguage(code) {
        const requested = normalizeLanguageCode(code, "");
        if (!requested) return;

        // Deux clics rapides : seul le dernier choix s'applique, quel que soit l'ordre d'arrivée des fichiers de langue.
        const requestId = ++state.languageRequestId;
        if (requested === state.language.code) return;
        let pack;
        try {
            pack = await loadLanguageScript(requested);
        } catch (error) {
            if (config.debug) console.warn("[ZOcre Loading] Language switch failed", requested, error);
            return;
        }
        if (requestId !== state.languageRequestId) return;
        state.language = pack;

        storeLanguage(requested);
        applyStaticLanguage();
        applyLoadingScreenInfo();
        applyNotices();
        updateMusicControls();
        showCurrentTip();
        refreshMusicTrackLabel();
        // applyStaticLanguage remet les textes d'attente : la dernière étape reçue de NANOS est réaffichée.
        if (state.lastLoadingUpdate) updateLoadingScreen(...state.lastLoadingUpdate);
        updateLanguageSwitch();
    }

    function bindLanguageSwitch() {
        if (!els.languageSwitch) return;
        els.languageSwitch.addEventListener("click", (event) => {
            const button = event.target.closest("[data-language]");
            if (button) void switchLanguage(button.dataset.language);
        });
        updateLanguageSwitch();
    }

    function stopBuiltInMenuMusic() {
        if (config.music?.stopBuiltInMenuMusic === false
            || state.builtInMenuMusicStopped) return true;

        if (window.Events && typeof window.Events.Call === "function") {
            try {
                window.Events.Call("StopMenuMusic");
                state.builtInMenuMusicStopped = true;

                if (state.menuMusicStopTimer) {
                    window.clearTimeout(state.menuMusicStopTimer);
                    state.menuMusicStopTimer = null;
                }

                return true;
            } catch (error) {
                if (config.debug) console.warn("[ZOcre Loading] StopMenuMusic failed", error);
            }
        }

        if (state.menuMusicStopAttempts >= 20) return false;

        state.menuMusicStopAttempts += 1;

        if (!state.menuMusicStopTimer) {
            state.menuMusicStopTimer = window.setTimeout(() => {
                state.menuMusicStopTimer = null;
                stopBuiltInMenuMusic();
            }, 100);
        }

        return false;
    }

    function revokeLocalAudioObjectUrl() {
        if (!state.localAudioObjectUrl) return;

        try {
            URL.revokeObjectURL(state.localAudioObjectUrl);
        } catch (_) {}

        state.localAudioObjectUrl = "";
    }

    function normalizeLocalAudioPath(value) {
        const raw = String(value || "").trim().replace(/\\/g, "/");
        if (!raw
            || raw.startsWith("/")
            || raw.startsWith("//")
            || raw.includes("://")
            || raw.includes("?")
            || raw.includes("#")) {
            return "";
        }

        const parts = raw.split("/");
        if (parts.length < 3
            || parts[0] !== "assets"
            || parts[1] !== "media"
            || parts.some((part) => !part || part === "." || part === "..")) {
            return "";
        }

        const lower = raw.toLowerCase();
        if (!lower.endsWith(".ogg") && !lower.endsWith(".webm") && !lower.endsWith(".mp3")) {
            return "";
        }

        return raw;
    }

    function getLocalAudioMime(path) {
        const lower = String(path || "").toLowerCase();
        if (lower.endsWith(".ogg")) return "audio/ogg";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        if (lower.endsWith(".webm")) return "audio/webm";
        return "";
    }

    function normalizeDirectAudioUrl(value) {
        const raw = String(value || "").trim();
        if (!raw) return "";

        try {
            const url = new URL(raw);
            return url.protocol === "https:" ? url.href : "";
        } catch (_) {
            return "";
        }
    }

    async function resolveLocalAudioSource(value) {
        const path = normalizeLocalAudioPath(value);
        const mime = getLocalAudioMime(path);

        if (!path || !mime) {
            setAudioStatus("error", "local-audio-path-invalid", "error");
            return "";
        }

        // A local page plays the packaged file directly; the browser reads its type
        // from the .ogg / .webm / .mp3 extension.
        if (IS_LOCAL_FILE_PAGE) return path;

        try {
            const response = await fetch(path, {
                cache: "no-store",
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const bytes = await response.arrayBuffer();
            if (bytes.byteLength === 0) {
                throw new Error("empty-local-audio");
            }

            return URL.createObjectURL(new Blob([bytes], { type: mime }));
        } catch (error) {
            setAudioStatus("error", "local-audio-fetch-error", "error");
            if (config.debug) {
                console.warn("[ZOcre Loading] Local audio fetch failed", error);
            }
            return "";
        }
    }

    // Le titre défile : il est écrit deux fois (libellé et répétition).
    function setMusicTrackText(value, withIcon = false) {
        [els.musicTrackLabel, els.musicTrackRepeat].forEach((node) => {
            node.textContent = value;
            if (!withIcon) return;
            const icon = document.createElement("img");
            icon.className = "audio-track-youtube";
            icon.src = "assets/branding/youtube-icon.svg";
            icon.alt = "";
            node.append(" ", icon);
        });
    }

    // Lien de la chaîne de l'artiste (trackMetadata.link) : HTTPS seulement.
    function parseHttpsLink(value) {
        if (typeof value !== "string" || !value.trim()) return "";
        try {
            const url = new URL(value.trim());
            return url.protocol === "https:" ? url.href : "";
        } catch (_) {
            return "";
        }
    }

    function updateMusicTrackLabel(source, music) {
        if (!els.musicTrack || !els.musicTrackLabel || !els.musicTrackRepeat) return;
        state.musicTrackSource = source;
        state.musicTrackMusic = music;
        const metadata = music?.trackMetadata?.[source];
        const title = typeof metadata?.title === "string" ? metadata.title.trim() : "";
        const artist = typeof metadata?.artist === "string" ? metadata.artist.trim() : "";
        const label = title ? title + (artist ? " — " + artist : "") : "";
        const link = label ? parseHttpsLink(metadata?.link) : "";
        state.musicTrackLink = link;

        // Le moteur n'ouvre aucun navigateur depuis l'écran de chargement : un clic copie le lien (comme Discord).
        setMusicTrackText(label, Boolean(link));

        const hint = text("static.musicChannelHint", "Click to copy the artist's YouTube channel link");
        els.musicTrack.title = link ? `${label} — ${hint}` : label;
        els.musicTrack.classList.toggle("has-link", Boolean(link));
        if (link) {
            els.musicTrack.setAttribute("role", "button");
            els.musicTrack.setAttribute("aria-label", `${label} — ${hint}`);
            els.musicTrack.tabIndex = 0;
        } else {
            els.musicTrack.removeAttribute("role");
            els.musicTrack.removeAttribute("aria-label");
            els.musicTrack.removeAttribute("tabindex");
        }
        els.musicTrack.hidden = !label;
    }

    function refreshMusicTrackLabel() {
        if (state.musicTrackSource) updateMusicTrackLabel(state.musicTrackSource, state.musicTrackMusic);
    }

    async function copyMusicTrackLink() {
        const link = state.musicTrackLink;
        if (!link) return;
        const copied = await copyTextToClipboard(link);
        const message = copied
            ? text("static.musicChannelCopiedLabel", "YouTube channel link copied")
            : text("static.officialLinkCopyFailedLabel", "Copy failed");
        setMusicTrackText(message);
        window.clearTimeout(state.musicTrackFeedbackTimer);
        state.musicTrackFeedbackTimer = window.setTimeout(refreshMusicTrackLabel, 1600);
    }

    async function playConfiguredTrack(tracks, music, localFiles = false) {
        if (!els.loadingMusic || tracks.length === 0) return false;

        const configuredSource = tracks[state.musicIndex % tracks.length];
        let playbackSource = configuredSource;

        if (localFiles) {
            const objectUrl = await resolveLocalAudioSource(configuredSource);
            if (!objectUrl) return false;

            revokeLocalAudioObjectUrl();
            state.localAudioObjectUrl = objectUrl.startsWith("blob:") ? objectUrl : "";
            playbackSource = objectUrl;
        } else {
            revokeLocalAudioObjectUrl();
        }

        els.loadingMusic.src = playbackSource;
        updateMusicTrackLabel(configuredSource, music);
        els.loadingMusic.volume = state.musicVolume;
        els.loadingMusic.loop = tracks.length === 1 && music.loopPlaylist !== false;
        if (state.musicPaused) {
            els.loadingMusic.pause?.();
            return true;
        }

        try {
            const result = els.loadingMusic.play?.();
            result?.catch?.((error) => {
                requestMusicGesture("html-audio-autoplay-blocked");
                if (config.debug) console.warn("[ZOcre Loading] Music autoplay delayed", error);
            });
        } catch (error) {
            requestMusicGesture("html-audio-autoplay-blocked");
            if (config.debug) console.warn("[ZOcre Loading] Music autoplay delayed", error);
        }

        return true;
    }

    function startAudioPlaylist(tracks, music, localFiles = false) {
        const sources = Array.isArray(tracks)
            ? tracks
                .map((value) => localFiles
                    ? normalizeLocalAudioPath(value)
                    : normalizeDirectAudioUrl(value))
                .filter(Boolean)
            : [];
        if (!els.loadingMusic || sources.length === 0) return false;

        const firstTrackKey = "zocre-loading:last-first-track";
        const shuffleTracks = music.shuffle === true && sources.length > 1;
        let lastFirstTrack = null;
        if (shuffleTracks) {
            try {
                lastFirstTrack = window.localStorage.getItem(firstTrackKey);
            } catch (_) {}
        }

        function buildPlaylistOrder(previousFirst = null) {
            const order = sources.map((_, index) => index);
            if (!shuffleTracks) return order;

            for (let index = order.length - 1; index > 0; index -= 1) {
                const target = Math.floor(Math.random() * (index + 1));
                [order[index], order[target]] = [order[target], order[index]];
            }

            if (sources[order[0]] === previousFirst) {
                const replacement = 1 + Math.floor(Math.random() * (order.length - 1));
                [order[0], order[replacement]] = [order[replacement], order[0]];
            }
            return order;
        }

        let order = buildPlaylistOrder(lastFirstTrack);
        let firstTrackStarted = false;
        let position = 0;
        let consecutiveFailures = 0;

        state.musicIndex = order[position];
        state.audioPlaylistLocalFiles = Boolean(localFiles);
        state.activeMusicMode = "audio";

        function advanceSource(allowLoop) {
            position += 1;

            if (position >= order.length) {
                if (!allowLoop) return false;
                order = buildPlaylistOrder();
                position = 0;
            }

            state.musicIndex = order[position];
            return true;
        }

        async function playCurrentSource() {
            const started = await playConfiguredTrack(
                sources,
                music,
                state.audioPlaylistLocalFiles
            );

            if (started) return true;

            consecutiveFailures += 1;
            if (consecutiveFailures >= sources.length
                || !advanceSource(music.loopPlaylist !== false)) {

                setAudioStatus("error", "audio-sources-exhausted", "error");
                return false;
            }

            return playCurrentSource();
        }

        state.nextMusicTrack = () => {
            if (!advanceSource(true)) return false;
            consecutiveFailures = 0;
            return playCurrentSource();
        };
        updateMusicControls();

        els.loadingMusic.addEventListener("playing", () => {
            consecutiveFailures = 0;
            if (shuffleTracks && !firstTrackStarted) {
                firstTrackStarted = true;
                const firstTrack = sources[state.musicIndex];
                try {
                    window.localStorage.setItem(firstTrackKey, firstTrack);
                } catch (_) {}
                if (config.debug && localFiles) {
                    console.info("[ZOcre Loading][Audio] first track", firstTrack);
                }
            }
            markMusicStarted("audio");
            stopBuiltInMenuMusic();
        });

        els.loadingMusic.addEventListener("ended", () => {
            if (sources.length === 1) return;
            if (!advanceSource(music.loopPlaylist !== false)) return;

            consecutiveFailures = 0;
            void playCurrentSource();
        });

        els.loadingMusic.addEventListener("error", () => {
            setAudioStatus("error", "html-audio-source-error", "error");
            consecutiveFailures += 1;

            if (consecutiveFailures >= sources.length
                || !advanceSource(music.loopPlaylist !== false)) {

                setAudioStatus("error", "audio-sources-exhausted", "error");
                return;
            }

            void playCurrentSource();
        });

        const retry = () => {
            if (els.loadingMusic.paused) resumeMusicFromGesture();
        };

        document.addEventListener("pointerdown", retry, { once: true });
        document.addEventListener("keydown", retry, { once: true });
        void playCurrentSource();
        return true;
    }

    function extractYouTubeVideoId(value) {
        const raw = String(value || "").trim();
        if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
        try {
            const url = new URL(raw);
            const host = url.hostname.toLowerCase().replace(/^www\./, "");
            if (host === "youtu.be") {
                const id = url.pathname.split("/").filter(Boolean)[0] || "";
                return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
            }
            if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
                if (url.pathname === "/watch") {
                    const id = url.searchParams.get("v") || "";
                    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
                }
                const parts = url.pathname.split("/").filter(Boolean);
                if (["embed", "shorts", "live"].includes(parts[0])) {
                    const id = parts[1] || "";
                    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
                }
            }
        } catch (_) {}
        return "";
    }

    function loadYouTubeApi(youtube) {
        if (window.YT?.Player) return Promise.resolve(window.YT);
        if (state.youtubeApiPromise) return state.youtubeApiPromise;

        const apiScript = typeof youtube.apiScript === "string" ? youtube.apiScript.trim() : "";

        try {
            const apiUrl = new URL(apiScript);
            if (apiUrl.protocol !== "https:"
                || apiUrl.hostname !== "www.youtube.com"
                || apiUrl.pathname !== "/iframe_api"
                || apiUrl.search
                || apiUrl.hash) {
                return Promise.reject(new Error("YouTube API URL is not allowed"));
            }
        } catch (_) {
            return Promise.reject(new Error("YouTube API URL is not allowed"));
        }

        state.youtubeApiPromise = new Promise((resolve, reject) => {
            const existing = document.querySelector('script[data-zocre-youtube-api="1"]');
            const previousReady = window.onYouTubeIframeAPIReady;
            let settled = false;

            const finish = () => {
                if (settled) return;
                if (!window.YT?.Player) return;
                settled = true;
                resolve(window.YT);
            };

            window.onYouTubeIframeAPIReady = () => {
                try {
                    if (typeof previousReady === "function") previousReady();
                } finally {
                    finish();
                }
            };

            if (!existing) {
                const script = document.createElement("script");
                script.src = apiScript;
                script.async = true;
                script.dataset.zocreYoutubeApi = "1";
                script.onerror = () => {
                    if (settled) return;
                    settled = true;
                    reject(new Error("Unable to load YouTube IFrame API"));
                };
                document.head.appendChild(script);
            }

            window.setTimeout(() => {
                if (window.YT?.Player) {
                    finish();
                    return;
                }
                if (!settled) {
                    settled = true;
                    reject(new Error("YouTube IFrame API timeout"));
                }
            }, 10000);
        });

        return state.youtubeApiPromise;
    }

    // When YouTube cannot play, the configured local files, then the direct HTTPS
    // URLs, take over once; without any, the reason is shown as an audio error.
    function startYouTubeFallback(music, reason = "youtube-unavailable") {
        if (state.youtubePlaybackConfirmed || state.youtubeFallbackStarted) return;
        state.youtubeFallbackStarted = true;

        if (state.youtubeFallbackTimer) {
            window.clearTimeout(state.youtubeFallbackTimer);
            state.youtubeFallbackTimer = null;
        }

        if (state.youtubePlayer?.destroy) {
            try { state.youtubePlayer.destroy(); } catch (_) {}
            state.youtubePlayer = null;
        }

        setAudioStatus("fallback", reason, "warning");
        if (startAudioPlaylist(music.files, music, true)) return;
        if (startAudioPlaylist(music.urls, music, false)) return;

        setAudioStatus("error", reason, "error");
    }

    async function startYouTubeMusic(music) {
        const youtube = music.youtube || {};
        const urls = Array.isArray(youtube.urls) ? youtube.urls : [];
        const ids = urls.map(extractYouTubeVideoId).filter(Boolean);
        if (!els.youtubeMusic || ids.length === 0) return false;

        state.activeMusicMode = "youtube";
        state.youtubePlaybackConfirmed = false;
        state.youtubeFallbackStarted = false;
        state.youtubeIndex = 0;
        state.youtubeErrorCount = 0;

        if (IS_LOCAL_FILE_PAGE) {
            startYouTubeFallback(music, "youtube-needs-web-origin");
            return true;
        }

        setAudioStatus("idle", "youtube-api-loading");

        try {
            const YT = await loadYouTubeApi(youtube);

            if (state.youtubePlayer?.destroy) {
                try { state.youtubePlayer.destroy(); } catch (_) {}
                state.youtubePlayer = null;
            }

            const playerVars = {
                autoplay: 0,
                controls: 0,
                disablekb: 1,
                fs: 0,
                playsinline: 1,
                rel: 0
            };

            if ((window.location.protocol === "http:" || window.location.protocol === "https:")
                && window.location.origin) {
                playerVars.origin = window.location.origin;
                playerVars.widget_referrer = window.location.href;
            }

            state.youtubePlayer = new YT.Player("youtubeMusic", {
                width: 200,
                height: 200,
                videoId: ids[0],
                playerVars,
                events: {
                    onReady(event) {
                        try {
                            const iframe = event.target.getIframe?.();
                            iframe?.setAttribute?.("aria-hidden", "true");
                            iframe?.setAttribute?.("referrerpolicy", "strict-origin-when-cross-origin");
                            iframe?.setAttribute?.("allow", "autoplay; encrypted-media");
                            event.target.setVolume(Math.round(state.musicVolume * 100));
                            event.target.unMute();
                            setAudioStatus("idle", "youtube-player-ready");

                            window.setTimeout(() => {
                                try {
                                    if (!state.musicPaused) event.target.playVideo();
                                } catch (error) {
                                    if (config.debug) console.warn("[ZOcre Loading] YouTube delayed play failed", error);
                                    startYouTubeFallback(music, "youtube-play-failed");
                                }
                            }, 150);
                        } catch (error) {
                            if (config.debug) console.warn("[ZOcre Loading] YouTube ready failed", error);
                            startYouTubeFallback(music, "youtube-ready-failed");
                        }
                    },
                    onStateChange(event) {
                        const value = Number(event.data);
                        const playing = Number(YT.PlayerState?.PLAYING ?? 1);
                        const ended = Number(YT.PlayerState?.ENDED ?? 0);

                        if (value === ended) {
                            if (ids.length > 1 || music.loopPlaylist !== false) {
                                state.youtubeIndex = (state.youtubeIndex + 1) % ids.length;
                                try {
                                    event.target.loadVideoById(ids[state.youtubeIndex]);
                                } catch (_) {
                                    startYouTubeFallback(music, "youtube-next-video-failed");
                                }
                            }
                            return;
                        }

                        if (value !== playing) return;

                        if (state.musicPaused) {
                            try { event.target.pauseVideo(); } catch (_) {}
                            return;
                        }

                        state.youtubePlaybackConfirmed = true;
                        state.youtubeErrorCount = 0;
                        markMusicStarted("youtube");

                        if (state.youtubeFallbackTimer) {
                            window.clearTimeout(state.youtubeFallbackTimer);
                            state.youtubeFallbackTimer = null;
                        }

                        stopBuiltInMenuMusic();
                    },
                    onAutoplayBlocked() {
                        requestMusicGesture("youtube-autoplay-blocked");
                    },
                    onError(event) {
                        const errorCode = Number(event.data);
                        const reason = errorCode === 153
                            ? "youtube-client-identity-153"
                            : `youtube-error-${Number.isFinite(errorCode) ? errorCode : "unknown"}`;

                        state.youtubeErrorCount += 1;
                        setAudioStatus("error", reason, "error");

                        if (youtube.retryNextVideoOnError !== false
                            && ids.length > 1
                            && state.youtubeErrorCount < ids.length) {
                            state.youtubeIndex = (state.youtubeIndex + 1) % ids.length;
                            try {
                                event.target.loadVideoById(ids[state.youtubeIndex]);
                                event.target.playVideo();
                                return;
                            } catch (_) {}
                        }

                        if (config.debug) console.warn("[ZOcre Loading] YouTube player error", event.data);
                        startYouTubeFallback(music, reason);
                    }
                }
            });

            const retry = () => {
                resumeMusicFromGesture();
            };
            document.addEventListener("pointerdown", retry, { once: true });
            document.addEventListener("keydown", retry, { once: true });

            state.youtubeFallbackTimer = window.setTimeout(
                () => startYouTubeFallback(music, "youtube-playback-timeout"),
                Math.max(4000, Number(youtube.playbackConfirmTimeoutMs) || 8000)
            );

            return true;
        } catch (error) {
            if (config.debug) console.warn("[ZOcre Loading] YouTube API unavailable", error);
            startYouTubeFallback(music, "youtube-api-unavailable");
            return false;
        }
    }

    function prepareAudioForUnload() {
        if (state.audioTeardownPrepared) return;
        state.audioTeardownPrepared = true;

        if (state.youtubeFallbackTimer) {
            window.clearTimeout(state.youtubeFallbackTimer);
            state.youtubeFallbackTimer = null;
        }
        if (state.menuMusicStopTimer) {
            window.clearTimeout(state.menuMusicStopTimer);
            state.menuMusicStopTimer = null;
        }

        try {
            if (els.loadingMusic) {
                els.loadingMusic.pause?.();
                els.loadingMusic.removeAttribute("src");
                els.loadingMusic.load?.();
            }
        } catch (_) {}

        revokeLocalAudioObjectUrl();

        try { state.youtubePlayer?.pauseVideo?.(); } catch (_) {}
    }

    async function configureMusic() {
        const music = config.music || {};

        if (music.enabled === false) {
            setAudioStatus("idle", "music-disabled");
            return;
        }

        setAudioStatus("idle", `mode-${String(music.mode || "file")}`);

        if (music.mode === "youtube" && await startYouTubeMusic(music)) return;
        if (music.mode === "file" && startAudioPlaylist(music.files, music, true)) return;
        if (music.mode === "url" && startAudioPlaylist(music.urls, music, false)) return;

        setAudioStatus("error", "no-audio-source-configured", "error");
    }

    function subscribeToNanosLoading() {
        if (!window.Events || typeof window.Events.Subscribe !== "function") {
            if (config.debug) {
                console.warn("[ZOcre Loading] NANOS Events bridge unavailable (preview mode).");
            }

            return;
        }

        window.Events.Subscribe("UpdateScreen", queueLoadingScreenUpdate);
    }

    async function copyTextToClipboard(value) {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(value);
                return true;
            }
        } catch (_) {}

        const input = document.createElement("textarea");
        input.value = value;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        input.style.pointerEvents = "none";
        document.body.appendChild(input);

        try {
            input.focus();
            input.select();
            return document.execCommand("copy");
        } catch (_) {
            return false;
        } finally {
            input.remove();
        }
    }

    function showOfficialLinkFeedback(node, labelPath, fallbackLabel) {
        if (!node) return;

        if (state.officialLinkFeedbackTimer) {
            window.clearTimeout(state.officialLinkFeedbackTimer);
            state.officialLinkFeedbackTimer = null;
        }

        node.textContent = text(labelPath, fallbackLabel);
        state.officialLinkFeedbackTimer = window.setTimeout(() => {
            applyStaticLanguage();
            state.officialLinkFeedbackTimer = null;
        }, 1400);
    }

    function bindOfficialLinks() {
        const links = config.officialLinks || {};
        const discordUrl = typeof links.discordUrl === "string" ? links.discordUrl.trim() : "";
        const githubUrl = typeof links.githubUrl === "string" ? links.githubUrl.trim() : "";

        const bind = (node, value) => {
            if (!node || !value) return false;

            try {
                const url = new URL(value);
                if (url.protocol !== "https:") return false;

                node.dataset.url = url.href;
                node.title = url.href;
                node.addEventListener("click", async (event) => {
                    event.preventDefault();
                    event.stopPropagation();

                    const copied = await copyTextToClipboard(url.href);
                    showOfficialLinkFeedback(
                        node,
                        copied ? "static.officialLinkCopiedLabel" : "static.officialLinkCopyFailedLabel",
                        copied ? "Link copied" : "Copy failed"
                    );
                });

                return true;
            } catch (_) {
                return false;
            }
        };

        const discordBound = bind(els.officialDiscordLink, discordUrl);
        const githubBound = bind(els.officialGitLink, githubUrl);
        if (els.officialLinks) {
            els.officialLinks.hidden = !discordBound && !githubBound;
        }
        if (els.officialDiscordLink) els.officialDiscordLink.hidden = !discordBound;
        if (els.officialGitLink) els.officialGitLink.hidden = !githubBound;
    }

    // Config text: one string, or one string per language code; empty means "use the language file".
    function configuredText(value) {
        if (typeof value === "string") return value;
        if (!value || typeof value !== "object") return "";
        return value[state.language.code] || value[config.fallbackLanguage] || "";
    }

    // The shader notice is shown only while NANOS reports the shader compilation stage.
    function updateShaderNotice() {
        if (!els.shaderNotice) return;
        els.shaderNotice.hidden = config.notices?.shaders?.show === false
            || state.stageName !== "CompilingShaders";
    }

    function applyNotices() {
        const notices = config.notices || {};
        const shaders = notices.shaders || {};
        const phase = notices.phase || {};
        const game = notices.gameName || config.brand?.fallbackServerName || "";
        const phaseName = configuredText(phase.name) || text("notices.phaseName", INTERNAL_FALLBACK.notices.phaseName);
        const fill = (message) => message.replace(/\{game\}/g, () => game).replace(/\{phase\}/g, () => phaseName);
        const pick = (value, key) => fill(configuredText(value) || text(`notices.${key}`, INTERNAL_FALLBACK.notices[key]));

        if (els.shaderNotice) {
            updateShaderNotice();
            els.shaderNoticeTitle.textContent = pick(shaders.title, "shadersTitle");
            els.shaderNoticeText.textContent = pick(shaders.text, "shadersText");
        }

        if (els.phaseNotice) {
            els.phaseNotice.hidden = phase.show !== true;
            els.phaseNoticeTitle.textContent = pick(phase.title, "phaseTitle");
            els.phaseNoticeText.textContent = pick(phase.text, "phaseText");
        }
    }

    function applyInterfaceOptions() {
        if (config.interface?.showTimeline === false) {
            els.stageTimeline.hidden = true;
        }
    }

    async function bootstrap() {
        state.language = await resolveLanguage(readStoredLanguage());
        applyStaticLanguage();
        bindLanguageSwitch();
        applyNotices();
        applyTheme();
        configureBackground();
        rotateTips();
        applyInterfaceOptions();
        bindOfficialLinks();
        waitForLoadingScreenInfo();
        bindMusicControls();
        void configureMusic();
        subscribeToNanosLoading();

        if (!window.Events && config.debug) {
            queueLoadingScreenUpdate(
                text("preview.primary", "Loading assets"),
                text("preview.secondary", "Preparing the environment"),
                31,
                100,
                62,
                100,
                NANOS_STAGE_ORDER.indexOf("LoadingAssets"),
                "LoadingAssets"
            );
        }
    }

    window.addEventListener("beforeunload", () => {
        prepareAudioForUnload();
    }, { once: true });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            void bootstrap();
        }, { once: true });
    } else {
        void bootstrap();
    }
})();
