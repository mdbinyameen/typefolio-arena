# PokéQuest Arena · Game expansion

The web client and Android source share the same game rules, live lookup, profile themes, illustrated quizzes, points shop, CPU play and Color studio. The Node and SQLite service manages online trainer presence, invitations, exchanges, scoring and collection updates.

## Checks

- Web and packaged Android JavaScript smoke tests cover 1,025 entries, deck navigation, favourites, live lookup, filters, matchups, quizzes and pack reveals.
- Node rules tests cover trade limits, Gold and Premium awards and point spending.
- Three pytest integration tests exercise the HTTP service. Ruff checks Python sources.
- Chromium checks covered mobile search, profile color, quiz and CPU battle, plus two simultaneous trainers, battle acceptance and reconnect. Remote artwork was not checked.

## Release readiness

Ready for local review. The Android SDK and Gradle were unavailable. No APK, public server deployment, GitHub publication or payment processing was performed. Online access is browser-bound and collections are separate from offline saves. See README for hosting and account limitations.

## Home and shop update

The new pixel landscape and game menu ship with a local Barlow Condensed font. The shared game engine supports a 5-point daily check-in and 450-point direct Classic purchases alongside the 150 and 500 point random draws.

Color Studio includes a Pokédex reference, type palette, brush, fill, undo and outline extraction for user uploads. The reference is separate from the drawing canvas. Browser checks used local assets with external artwork requests disabled.

## Trainer trading

Trade with trainers opens the online exchange from home. Each trainer can choose eligible Classic cards, review incoming offers and decline or accept. Browser testing confirmed the received and given cards in both trainers’ Pokédex collections after acceptance.

## Collector interface

Added illustrated Classic and Premium packs, a separate reveal step, rarity frames, a trainer pass, mobile navigation, first-pack guidance and live trade selection previews. Prices and multiplayer rules are unchanged. Browser tests cover a 15-answer quiz run, purchase, reveal and persistence. The Android archive includes the updated client. Native compilation remains unverified.

## Android 3.2.0

Light and Dark are device preferences. Light uses ivory and vermilion. Dark uses charcoal and orange. The new trainer pass, shop and trade screens were checked in Chromium. Both palettes fit a 375 px viewport and the preference survives reload. The release workflow builds PokeQuest-Arena-v3.2.0.apk with the existing application ID and the PokéQuest Arena launcher label. Native compilation and publishing run on GitHub Actions.
