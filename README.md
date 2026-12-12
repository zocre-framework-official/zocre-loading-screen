<!-- ZOCRE_LOADING_ARTWORK_START -->
<p align="center">
  <img src="assets/branding/zocre-framework.png" alt="ZOcre Framework" width="560">
</p>
<!-- ZOCRE_LOADING_ARTWORK_END -->

<h1 align="center">ZOcre Loading Screen</h1>

<p align="center"><strong>Écran de chargement officiel ZOcre pour NANOS / nanos world.</strong></p>

<p align="center">
  <a href="https://github.com/zocre-framework-official/zocre-loading-screen/releases/latest">
    <img src="https://img.shields.io/github/v/release/zocre-framework-official/zocre-loading-screen?style=for-the-badge&label=Version&color=F5A800" alt="Dernière version">
  </a>
  <a href="https://discord.gg/Ey4dn4Cbqj">
    <img src="https://img.shields.io/badge/Discord-Officiel-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Discord officiel">
  </a>
  <a href="https://ko-fi.com/zocreframework">
    <img src="https://img.shields.io/badge/Ko--fi-Soutenir_ZOcre-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white" alt="Soutenir ZOcre sur Ko-fi">
  </a>
</p>

> **Disponible sur GitHub et sur le Vault/Store NANOS sous le nom `zocre-loading-screen`.**
> Les nouveautés de chaque version sont dans `CHANGELOG.md` et dans les notes de version GitHub.

## Français

### Présentation

**ZOcre Loading Screen** est un écran de chargement NANOS autonome. Il fonctionne sans le framework principal, sans base de données et sans dépendance gameplay.

### Fonctionnalités

- progression réelle fournie par NANOS via `UpdateScreen` ;
- timeline compacte des étapes de chargement ;
- interface française et anglaise avec fallback anglais ;
- trois fonds locaux configurables en slideshow ;
- logo ZOcre Framework transparent ;
- fond vidéo WebM local optionnel ;
- choix de la langue par deux drapeaux sous le logo, gardé d'une connexion à l'autre ;
- messages du moteur NANOS réécrits dans la langue choisie (12 langues reconnues) ;
- musique activée par défaut : quatre pistes livrées, ordre aléatoire, bouton « Suivant », titre de la piste qui défile (un clic copie le lien de la chaîne de l'artiste) ;
- audio local OGG, WebM ou MP3, URL audio HTTPS directe, ou YouTube en mode best-effort ;
- avis « Compilation des shaders » affiché seulement pendant cette étape ;
- bandeau de phase du jeu (Alpha, Bêta…) en haut de l'écran, désactivé par défaut ;
- aucun framework JavaScript lourd et aucun CDN obligatoire.

### Structure

```text
zocre-loading-screen/
├── Package.toml
├── index.html
├── Config/
│   └── config.js
├── Script/
│   ├── config-runtime.js
│   ├── app.js
│   ├── nanos-messages.js
│   └── style.css
├── Licenses/
│   ├── LICENSE.md
│   ├── COPYRIGHT.md
│   └── NOTICE.md
├── Languages/
│   ├── fr.js
│   └── en.js
└── assets/
```

`Package.toml` et `index.html` restent à la racine conformément au contrat NANOS du type `loading-screen`.

### Configuration

La configuration utilisateur se trouve uniquement dans `Config/config.js`. Le fichier est organisé en sections courtes et lisibles ; les réglages techniques restent internes à `Script/config-runtime.js`, qui construit et valide la configuration effective.

Le schéma de configuration courant est `schemaVersion = 1`.

Personnalisez vos réglages dans `Config/config.js` et conservez-en une copie de sauvegarde.

Valeurs audio par défaut :

```text
music.enabled = true
music.mode    = "file"
music.volume  = 0.60
music.shuffle = true
```

Pour changer de musique, placez vos fichiers `.ogg`, `.webm` ou `.mp3` dans `assets/media/`, listez-les dans `music.files` et donnez à chacun un titre dans `music.trackMetadata` (`title`, `artist`, `link` en HTTPS facultatif). Pour couper la musique : `music.enabled = false`.

Depuis NANOS 1.174.1, le jeu ouvre l'écran de chargement comme un fichier local. YouTube refuse alors de jouer : l'écran passe automatiquement aux fichiers `music.files` puis aux adresses `music.urls` configurés. Pour une musique fiable, utilisez `music.mode = "file"` ou `"url"` (adresse HTTPS directe).

Le mini-player gère pause/reprise et piste suivante. Les flèches haut/bas règlent le volume. Il n'existe pas de raccourci global Espace.

Taille : NANOS accepte un écran de chargement de 32 Mo au plus ; au-delà, le serveur l'écrit dans son journal et les joueurs voient l'écran par défaut. Les quatre pistes livrées occupent environ 30 Mo : retirez-en avant d'ajouter les vôtres, ou utilisez `music.mode = "url"`.

Avis affichés (section `notices`) : l'avis des shaders (`notices.shaders.show`, actif par défaut) et le bandeau de phase (`notices.phase.show = true`, `notices.phase.name = "Bêta"`, par exemple). Laissez un texte vide pour reprendre celui de `Languages/`, ou donnez un texte par langue : `{ fr: "…", en: "…" }`.

Toute valeur invalide dans `Config/config.js` est remplacée par la valeur par défaut, sans bloquer l'écran.


### Installation NANOS

Depuis NANOS 1.174.1, le serveur envoie lui-même l'écran de chargement au joueur juste après la vérification Steam ; d'après la documentation de nanos world, cela vaut aussi avec Steam Relay. À la première connexion, et après chaque mise à jour de l'écran, le joueur voit l'écran par défaut de nanos world le temps du téléchargement ; l'écran est ensuite gardé en cache. Placez le dossier du paquet dans `Packages/` et indiquez son nom dans `Config.toml` :

```toml
[game]
loading_screen = "zocre-loading-screen"
```

Le nom du dossier doit être exactement celui de `loading_screen`. Depuis GitHub, nommez le dossier `zocre-loading-screen`. Depuis le Vault/Store NANOS, le paquet est installé sous l'identifiant de sa page Vault : indiquez ce nom de dossier dans `loading_screen`. Le serveur ne télécharge pas l'écran de chargement tout seul : installez-le d'abord, depuis le Vault du jeu ou avec `NanosWorldServer.exe --cli install package <identifiant>` (l'identifiant figure dans l'adresse de la page Vault).

Mise à jour depuis la version 0.5.2 : gardez une copie de votre `Config/config.js`, remplacez le contenu du dossier du paquet par celui de la 2.0.0, puis reportez vos réglages dans le nouveau `Config/config.js`. Le nom du dossier et `loading_screen` ne changent pas.

### Liens officiels

- Discord officiel : https://discord.gg/Ey4dn4Cbqj
- GitHub officiel : https://github.com/zocre-framework-official/zocre-loading-screen
- Vault / Store NANOS : https://nanos-world.com/store/packages/ncore-loading-screen
- Soutenir ZOcre / Ko-fi : https://ko-fi.com/zocreframework

Dans le loading screen, cliquer sur ces entrées copie l'URL dans le presse-papiers au lieu de naviguer dans le WebUI CEF.

### Licence

Voir `Licenses/LICENSE.md`, `Licenses/AI-POLICY.md`, `Licenses/COPYRIGHT.md` et `Licenses/NOTICE.md`.

ZOcre Loading Screen est un logiciel propriétaire ZOcre. Les droits d'utilisation d'une copie officielle sont définis par la licence incluse dans le package.

---

## English

**Available on GitHub and on the NANOS Vault/Store as `zocre-loading-screen`. What changed in each version is in `CHANGELOG.md` and in the GitHub release notes.**

### Overview

**ZOcre Loading Screen** is a standalone NANOS loading screen. It works independently of the main framework, without a database, and without gameplay dependencies.

### Features

- real loading progress provided by NANOS through `UpdateScreen`;
- compact loading-stage timeline;
- French and English UI with English fallback;
- three configurable local slideshow backgrounds;
- transparent ZOcre Framework logo;
- optional local WebM video background;
- language picked with two flags under the logo, remembered between connections;
- NANOS engine messages rewritten in the chosen language (12 languages recognized);
- music enabled by default: four bundled tracks, shuffled order, "Next" button, scrolling track title (a click copies the artist's channel link);
- local OGG, WebM or MP3 audio, direct HTTPS audio URL, or best-effort YouTube;
- "Shader Compilation" notice shown only during that stage;
- game phase banner (Alpha, Beta…) at the top of the screen, off by default;
- no heavy JavaScript framework and no mandatory CDN.

### Layout

```text
zocre-loading-screen/
├── Package.toml
├── index.html
├── Config/
│   └── config.js
├── Script/
│   ├── config-runtime.js
│   ├── app.js
│   ├── nanos-messages.js
│   └── style.css
├── Licenses/
│   ├── LICENSE.md
│   ├── COPYRIGHT.md
│   └── NOTICE.md
├── Languages/
│   ├── fr.js
│   └── en.js
└── assets/
```

`Package.toml` and `index.html` stay at package root as required by the NANOS `loading-screen` contract.

### Configuration

User configuration is located only at `Config/config.js`. The file is organized into short, readable sections; technical settings remain internal to `Script/config-runtime.js`, which builds and validates the effective configuration.

The current configuration schema is `schemaVersion = 1`.

Customize your settings in `Config/config.js` and keep a backup copy.

Default audio policy:

```text
music.enabled = true
music.mode    = "file"
music.volume  = 0.60
music.shuffle = true
```

To change the music, put your `.ogg`, `.webm` or `.mp3` files in `assets/media/`, list them in `music.files` and give each one a title in `music.trackMetadata` (`title`, `artist`, optional HTTPS `link`). To turn the music off: `music.enabled = false`.

Since NANOS 1.174.1, the game opens the loading screen as a local file. YouTube then refuses to play: the screen automatically switches to the configured `music.files`, then `music.urls`. For reliable music, use `music.mode = "file"` or `"url"` (a direct HTTPS address).

The mini-player controls pause/resume and next track. Arrow Up/Down controls volume. There is no global Space shortcut.

Size: NANOS accepts a loading screen of 32 MB at most; above that, the server logs it and players see the default screen. The four bundled tracks take about 30 MB: remove some before adding your own, or use `music.mode = "url"`.

Notices (`notices` section): the shader notice (`notices.shaders.show`, on by default) and the phase banner (`notices.phase.show = true`, `notices.phase.name = "Beta"`, for example). Leave a text empty to use the one from `Languages/`, or give one text per language: `{ fr: "…", en: "…" }`.

Any invalid value in `Config/config.js` is replaced by its default, without blocking the screen.


### NANOS installation

Since NANOS 1.174.1, the server sends the loading screen to the player right after Steam validation; according to the nanos world documentation, this also applies with Steam Relay. On the first connection, and after each update of the screen, the player sees the nanos world default screen while it downloads; the screen is then cached. Put the package folder in `Packages/` and set its name in `Config.toml`:

```toml
[game]
loading_screen = "zocre-loading-screen"
```

The folder name must match `loading_screen` exactly. From GitHub, name the folder `zocre-loading-screen`. From the NANOS Vault/Store, the package is installed under the identifier of its Vault page: set that folder name in `loading_screen`. The server does not download the loading screen by itself: install it first, from the in-game Vault or with `NanosWorldServer.exe --cli install package <identifier>` (the identifier is in the Vault page address).

Updating from version 0.5.2: keep a copy of your `Config/config.js`, replace the content of the package folder with 2.0.0, then carry your settings over to the new `Config/config.js`. The folder name and `loading_screen` stay the same.

### Official links

- Official Discord: https://discord.gg/Ey4dn4Cbqj
- Official GitHub: https://github.com/zocre-framework-official/zocre-loading-screen
- NANOS Vault / Store: https://nanos-world.com/store/packages/ncore-loading-screen
- Support ZOcre / Ko-fi: https://ko-fi.com/zocreframework

Inside the loading screen, clicking these entries copies the URL to the clipboard instead of navigating the CEF WebUI.

### License

See `Licenses/LICENSE.md`, `Licenses/AI-POLICY.md`, `Licenses/COPYRIGHT.md`, and `Licenses/NOTICE.md`.

ZOcre Loading Screen is proprietary ZOcre software. Rights for an official copy are defined by the license included with the package.


---

## Support public

- Discord officiel : https://discord.gg/Ey4dn4Cbqj
- Organisation ZOcre Framework : https://github.com/zocre-framework-official
- Soutenir ZOcre / Ko-fi : https://ko-fi.com/zocreframework
- Support : [SUPPORT.md](SUPPORT.md)
