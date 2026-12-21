# Keep your collection when updating

Keep the v3.3 beta installed. Its signing key was generated on a temporary build machine and was not saved. The Stable app has a separate application ID so Android can keep both apps. They do not share storage.

## Copy your beta collection first

1. On your own Mac or Linux computer, open Chrome. On Android enable Developer options and USB debugging temporarily. Connect with a data cable and authorise only your own computer. Open the beta with the correct trainer visible.
2. In desktop Chrome open **chrome://inspect/#devices**. Enable Discover USB devices. Under your phone select **inspect** on the PokéQuest WebView showing appassets.androidplatform.net/assets/index.html. If missing, check the cable, the authorisation prompt and that the debug beta is open. Do not clear app storage.
3. In DevTools open **Application → Local Storage → https://appassets.androidplatform.net**. Copy the complete **value** of **typefolio.profiles** into a private plain-text file. It starts with [ and ends with ]. Do not copy accounts or tokens. This preserves all offline trainers, cards, tiers, points and wins. The raw array does not include favourites. Keep a copy before continuing.
4. Optional, to include favourites and the active trainer, review the following read-only expression and run it in the inspected beta's Console instead. It reads only offline progress, copies it to your clipboard and makes no network requests. If Chrome restricts paste, use the Application panel method above. Save the result privately. Never share your backup in an issue.

~~~js
(() => {
  const read = k => JSON.parse(localStorage.getItem('typefolio.' + k));
  const profiles = read('profiles');
  const stars = profiles.map((p,i) => read('stars.local.' + p.name) ?? (i ? [] : read('favorites') ?? []));
  copy(JSON.stringify({arena:1, profiles, stars, active:read('active') || 0}));
})();
~~~

5. Disconnect and turn off USB debugging. Use a private transfer method to get the text to the phone. Open Stable or [the web app](https://mdbinyameen.github.io/typefolio-arena/), tap your trainer name → **Back up or restore**, paste the text and select **Preview restore**. Compare card counts and points before choosing **Restore as new trainers**. Matching names get a suffix. Open My Pokédex and verify the tiers, then reopen the app to check persistence. The web app and APK have separate storage. Restoring one does not change the other. Leave the original beta installed.

## Install Stable on Mac or Linux

Install Android SDK Build-Tools via Android Studio and Java 17 or newer. Download the stable update ZIP from the GitHub release, extract it and open a terminal in the extracted folder. Use your existing private Android keystore and alias. Keep a secure backup of the original key and passwords. Never commit or upload them. Use these commands, substituting your own path and alias.

~~~bash
shasum -a 256 -c SHA256SUMS
bash sign-update.sh unsigned.apk /path/to/your-key.jks your-alias
~~~

On Linux you can use sha256sum -c SHA256SUMS. Enter passwords only at the local prompts. Transfer the resulting PokéQuest-Stable APK to your phone and install it with Play Protect enabled. Stop if installation is blocked. The first Stable install is separate from v3.3. It will start empty apart from starter cards until you restore.

## Later updates

Use the same computer account, keystore and alias for each new Stable build. The helper keeps the signer fingerprint and version in ~/.pokequest-stable. Back up that directory alongside the keystore. Install over Stable using Android's **Update** prompt. Stop if Android asks to uninstall. Stable keeps the same ID and WebView storage origin. Back up before updates by selecting **Back up or restore → Select backup text**, using Copy and saving it privately. Online accounts, artwork and unfinished games are excluded.
