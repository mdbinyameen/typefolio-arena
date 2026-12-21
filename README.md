# PokéQuest Arena

[Play the original game](https://mdbinyameen.github.io/typefolio-arena/) · [Android releases](https://github.com/mdbinyameen/typefolio-arena/releases) · [Transfer your cards](UPDATES.md) · [Android Studio source](./PokeQuest-Arena-Android-Studio.zip)

Browse the 1,025-entry Pokémon index, build your collection, play quizzes, battle and trade. This unofficial fan project is the default web and Android edition in this repository.

> **Still on Android v3.3.0 beta? Keep it installed.** Its temporary signing key was lost. The Stable APK installs separately and starts with its own collection. [Copy your offline trainers on Mac or Linux](UPDATES.md) before changing anything. Compare cards, tiers and points after restoring, then reopen Stable to verify your save. Never clear the beta’s storage to fix an install error.

Stable-update.zip contains an unsigned APK and a local signing helper. Use the same private key for every Stable update. The separate [Typefolio Arena experiment](arena.html) cannot import these collections.

Use the sun or moon button in the header to switch between Light and Dark. The setting is saved on this device. The glass controls adapt to both themes.

**iPhone** — Open the browser link in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if shown and tap Add. This is a web app. There is no App Store or IPA release.

**Android** — Use the browser link in Chrome and choose Add to Home screen. Keep Play Protect enabled. Older GitHub releases are debug builds. A block was reported and the cause is unconfirmed. Leave blocked APKs uninstalled. Local progress may be lost if you clear storage or uninstall.

Play quizzes, duel other trainers, and build a 1,025-card index. Start with three random Classic cards. Search by name or number to view any profile. Favourites are bookmarks. Only owned cards count toward completion.

## Play locally

Run `node server.cjs` with Node 24 or newer and open http://127.0.0.1:8787 in two different browser profiles. In each, select Trade with trainers, enter a different trainer name and choose Join online. Select cards and send an invitation. The other trainer accepts in Trade with trainers or Online battles. Invitations expire after one minute. Presence refreshes every five seconds and expires after 18 seconds of inactivity.

Offline profiles live in browser storage. Previous collections and favourites carry into Rookie. Online profiles use device tokens saved in the same browser, with no password recovery or cross-device login. Everyone sharing that browser can switch profiles. Clearing storage removes access. Use Switch trainer to return to a local profile. Progress stays separate. The web shell caches after first load on localhost or HTTPS. Artwork and expanded profiles need network access.

## Rewards

- Claim 5 points once per trainer per UTC day on the home screen. Online claims use server time.
- Choose a specific unowned Classic card for 450 points in Card shop, or open a random pack.
- Earn 10 points per correct answer. A Classic pack costs 150 and Premium costs 500. Each reveals a random missing species. Points have no cash value.
- The higher base stat plus a random roll from 0 to 40 wins 25 points. Every fifth win grants a random Gold card and every tenth grants Premium instead, while species remain.
- Only Classic cards can be traded. The first three daily trades earn 10 points each, resetting at midnight UTC.
- Color Studio uses the selected Pokédex entry as a visual reference and derives a palette from its types. Upload a PNG or JPEG to trace outlines, paint and fill regions. The original moth puzzle is available separately. Images stay on the device. Leaving the studio clears the drawing.

## Android updates and collection safety

- Keep the same Android application ID and signing certificate for every in-place update, with a higher version code. Keep a private backup of the signing key.
- Do not uninstall a working installation just to install a differently signed APK. Export and verify a collection backup first. See [update and migration instructions](./UPDATES.md) and [GitHub releases](../../releases).
- Stable Android builds are available for developer signing and testing. Play Protect should remain enabled; signing alone does not guarantee acceptance.

## Publication readiness

This repository is a development prototype, not an approved Google Play or App Store release. Pokémon characters, names, artwork, marks and ball designs are third-party intellectual property. A fan-project disclaimer or API attribution does not grant distribution rights. Before public store submission, obtain applicable permissions or replace these materials with original or properly licensed content, including the icon, screenshots and marketing copy. Review the [Google Play intellectual property policy](https://support.google.com/googleplay/android-developer/answer/9888072), prepare a signed Android App Bundle, meet current target SDK and testing requirements, and accurately complete privacy, data safety and content-rating declarations. Do not upload signing credentials.

## Hosting and Android

The Node service binds to loopback. Use an HTTPS reverse proxy and persistent SQLite storage (`DB`, default arena.sqlite, and `PORT`, default 8787). Run a single instance because pending invitations are in memory. For a separate static origin, set WEB_ORIGIN on the server and change endpoint in arena.js to the full HTTPS URL ending in /arena. GitHub Pages alone supports offline profiles only. Configure rate limits, account recovery and abuse controls before public release.

Extract PokeQuest-Arena-Android-Studio.zip and open typefolio-android with JDK 17, Gradle 8.9 and Android SDK 35. Stable uses its own application ID, separate from the v3.3 beta. To update assets, extract first, edit the root web files, then run `sh package-android.sh`. The archive is a base project. Copy the current root index.html, styles.css, app.js and arena.js into typefolio-android/app/src/main/assets before a local build, as CI does.

[Android Actions](../../actions/workflows/build-android.yml) produces an unsigned release APK and AAB for developer signing only. Use the owner's release signing configuration for APK distribution or sign the bundle with the upload key for Play Console internal testing. Never commit a keystore or passwords. Signing does not guarantee Play Protect approval. A release signed with a different key cannot update a debug installation in place.

## Verification

Run `node tests/smoke-test.cjs .`, `node tests/rules.cjs`, `pytest` and `ruff check .`.

Unofficial fan project. Pokémon and related marks belong to their owners. Offline facts from [Pokémon Database](https://pokemondb.net/pokedex/all). Expanded profiles and remote reference artwork from [PokéAPI](https://pokeapi.co/).
