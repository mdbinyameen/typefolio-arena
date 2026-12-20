# Pokéfolio

An unofficial Pokémon reference card deck for Android and the web with a vertical swipe experience, search, favourites, a collection, and trivia games.

- **[Play in your browser](https://mdbinyameen.github.io/pokefolio/)**
- **[Latest Android APK](https://github.com/mdbinyameen/pokefolio/releases/latest)** (available after the Android build succeeds)
- **[Download Android Studio source project](./Typefolio-Android-Studio.zip)**

## Browsing

Swipe up or down to change cards. Swipe from the left for My index, Favourites, Full index and Games. Swipe from the right for the profile. On wider screens (600 CSS pixels and above) the profile stays open beside the card. The top bar provides search and games.

## Features

* All 1,025 base species through Generation 9 with offline numbers, names, types, base stats and matchups.
* Swipe through cards, search and filter the National index.
* Expanded abilities, forms, moves and evolutions via PokéAPI online.
* Local collection, favourites, Type Trial, Stat Duel, Generation Quiz and Mystery Draw rewards.

## Android
Download the APK from Releases on an Android phone. Android may prompt for permission to install apps from the browser. This is a debug build, not a Google Play release. Upgrades between CI builds may require uninstalling the prior version, which erases local progress.

The browser app is self-contained in `index.html`. Extract the Android source ZIP and open the `typefolio-android` directory in Android Studio. GitHub Actions uses JDK 17, Gradle 8.9, Android SDK 35, and Android Gradle Plugin 8.7.3.

## Data and affiliation

Offline facts: [Pokémon Database](https://pokemondb.net/pokedex/all). Expanded profiles: [PokéAPI](https://pokeapi.co/). Typefolio is an unofficial fan reference project, not affiliated with Nintendo, Game Freak, The Pokémon Company or Inshorts. All third-party Pokémon marks belong to their owners. Reference images load online from the PokéAPI sprites repository. Progress is stored locally; no ads, accounts or purchases.
