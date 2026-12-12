# Changelog

## Français

### 2.0.0 — 2026-12-12

- nom de dossier conseillé depuis GitHub : `zocre-loading-screen` ; sur le Vault/Store NANOS, la 2.0.0 est publiée sur la page habituelle du paquet, sous son identifiant d'origine (le nom du dossier doit toujours correspondre à `loading_screen`) ;
- barre de chargement sur toute la largeur de l'écran ;
- musique activée par défaut, avec quatre pistes livrées (MP3 et OGG), lues dans un ordre aléatoire qui ne recommence pas par la même piste ;
- mini-player : bouton « Suivant » et titre de la piste qui défile ; un clic sur le titre copie le lien de la chaîne de l'artiste ;
- deux drapeaux sous le logo pour passer l'écran en français ou en anglais ; le choix est gardé d'une connexion à l'autre ;
- messages du moteur NANOS (connexion, téléchargement…) réécrits dans la langue de l'écran ;
- avis « Compilation des shaders » au-dessus de la barre, affiché seulement pendant cette étape ;
- bandeau de phase du jeu (Alpha, Bêta…) en haut de l'écran, à activer dans `Config/config.js` (`notices.phase`) ;
- barre de chargement sur un fond adouci, textes plus lisibles ;
- configuration : chaque réglage nouveau est contrôlé ; une valeur invalide reprend sa valeur par défaut ;
- étapes de chargement lues par leur nom NANOS, y compris la file d'attente du serveur et la récupération des assets chargés : la frise affiche la bonne étape ;
- pourcentage et barre principale cohérents avec la frise : ils avancent sur toute la connexion au lieu de repartir de 0 à chaque étape ; l'étape active garde son pourcentage NANOS réel ;
- installation documentée pour NANOS 1.174.1 (écran envoyé par le serveur) ;
- musique en mode fichier de nouveau fonctionnelle depuis que NANOS 1.174.1 ouvre l'écran comme fichier local ; YouTube, refusé dans ce cas, passe automatiquement aux fichiers puis aux adresses configurés.

### 0.5.2 — 2026-11-01

- identité affichée ZOcre et logo Framework transparent ;
- libellés FR/EN, métadonnées et références des médias cohérents ;
- lien GitHub officiel conservé ;
- progression NANOS, modes audio et contrat de chargement conservés ;
- identifiants internes de configuration actualisés, avec configuration documentée dans le README ;
- identifiant technique conservé ; version 0.5.2 disponible sur le Vault/Store NANOS.

---

## English

### 2.0.0 — 2026-12-12

- recommended folder name from GitHub: `zocre-loading-screen`; on the NANOS Vault/Store, 2.0.0 is published on the package's usual page, under its original identifier (the folder name must always match `loading_screen`);
- loading bar across the full width of the screen;
- music enabled by default, with four bundled tracks (MP3 and OGG), played in a shuffled order that never starts twice with the same track;
- mini-player: "Next" button and scrolling track title; a click on the title copies the artist's channel link;
- two flags under the logo switch the screen between French and English; the choice is remembered between connections;
- NANOS engine messages (connection, download…) rewritten in the screen language;
- "Shader Compilation" notice above the bar, shown only during that stage;
- game phase banner (Alpha, Beta…) at the top of the screen, enabled in `Config/config.js` (`notices.phase`);
- loading bar on a softened background, more readable texts;
- configuration: every new setting is checked; an invalid value falls back to its default;
- loading stages read by their NANOS name, including the server queue and the loaded-assets fetch: the timeline shows the right stage;
- main percentage and bar consistent with the timeline: they move forward over the whole connection instead of restarting from 0 at every stage; the active stage keeps its real NANOS percentage;
- installation documented for NANOS 1.174.1 (screen sent by the server);
- file-mode music works again now that NANOS 1.174.1 opens the screen as a local file; YouTube, refused in that case, automatically switches to the configured files, then addresses.

### 0.5.2 — 2026-11-01

- displayed ZOcre identity and transparent Framework logo;
- consistent French/English labels, metadata and media references;
- official GitHub link preserved;
- NANOS progress, audio modes and loading contract retained;
- updated internal configuration identifiers, with configuration documented in the README;
- technical package identifier retained; version 0.5.2 available on the NANOS Vault/Store.
