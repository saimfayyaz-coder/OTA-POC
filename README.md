# OTA POC (React Native + hot-updater)

This is a proof of concept for Over-The-Air (OTA) updates in React Native. It ships JS-only changes to installed release builds without a store release. It uses [hot-updater](https://github.com/gronxb/hot-updater) with Supabase for storage, the database and the update server (an Edge Function).

- **Update strategy:** `fingerprint`. A bundle only reaches binaries whose native code matches `fingerprint.json`.
- **Channels:** `dev`, `staging`, `production`.
- **Debug builds** load JS from Metro. **Release builds** load the latest OTA bundle and fall back to the bundle shipped in the app.

## Supabase + hot-updater init (once)

1. Create a Supabase project at [supabase.com](https://supabase.com). Note its project ref (the `<project-ref>` in `https://<project-ref>.supabase.co`).
2. Create a Supabase personal access token (Account → Access Tokens).
3. Install the packages:
   ```sh
   npm i @hot-updater/react-native
   npm i -D hot-updater @hot-updater/bare @hot-updater/supabase
   ```
4. Run init and choose **supabase** and **bare**:
   ```sh
   npx hot-updater init --provider supabase --build bare
   ```
   When prompted, give the project ref, the access token, a storage bucket name (`hot-updater-storage`) and an Edge Function name. Init then:
   - creates the storage bucket and the database tables
   - deploys the Edge Function that apps call for updates
   - writes `hot-updater.config.ts` and saves inputs to `.env.hotupdater`
5. Check `.env.hotupdater` against `.env.hotupdater.example`: the Supabase URL, service role key and bucket. Only the CLI uses this file. Keep it git-ignored and never bundle it.
6. Create the client API key that the app sends as `x-api-key`:
   ```sh
   npx hot-updater api-key create
   ```
7. Verify the setup: `npx hot-updater doctor`.
8. Create the first fingerprint: `npm run fingerprint`, then commit `fingerprint.json`.

To redo init later without prompts, run `npx hot-updater init --provider supabase --from-env-file .env.hotupdater`.

## App setup (once)

1. Copy `.env.example` to `.env.development`, `.env.staging` and `.env.production`. Set `HOT_UPDATER_URL` (`https://<project-ref>.supabase.co/functions/v1/<function-name>`) and `HOT_UPDATER_API_KEY` (the key from step 6 above, never the service role key). If `HOT_UPDATER_URL` is empty, OTA is off for that flavor.
2. JS side: [otaClient.ts](src/shared/lib/ota/otaClient.ts) calls `HotUpdater.init(...)`, and [withOtaUpdates.tsx](src/app/lib/withOtaUpdates.tsx) wraps the app.
3. Config lives in [hot-updater.config.ts](hot-updater.config.ts).

## Android (done)

1. [MainApplication.kt](android/app/src/main/java/com/otapoc/MainApplication.kt): release builds use `HotUpdater.getJSBundleFile(applicationContext)`.
2. [build.gradle](android/app/build.gradle): each flavor sets its channel with `manifestPlaceholders = [hotUpdaterChannel: "dev" | "staging" | "production"]`.
3. Build and install a release APK: `npm run build:android:dev` (or `:stage` / `:prod`).
4. Change JS, then deploy an OTA bundle: `npm run ota:dev` (or `ota:stage` / `ota:prod`).
5. Restart the app. It downloads and applies the update.

## iOS (code done, needs a Mac to build)

1. [AppDelegate.swift](ios/OtaPoc/AppDelegate.swift): `import HotUpdater`, and release builds use `HotUpdater.bundleURL()`.
2. No Podfile edit is needed. Autolinking adds the `HotUpdater` pod.
3. **Still to do on a Mac or cloud macOS CI:**
   - `cd ios && bundle exec pod install`
   - Set the channel by adding `HOT_UPDATER_CHANNEL` to `Info.plist`. If it is missing, the channel defaults to `production`.
   - Point react-native-config at an env file, for example by building with `ENVFILE=.env.production`. Otherwise `HOT_UPDATER_URL` is empty and OTA is off.
   - Build and install a Release build.
4. Deploy an iOS OTA bundle. This works from Windows: `npx hot-updater deploy -p ios -c production -f`.

## Native changes

OTA only carries JS and assets. After a native change (a new native library, permissions, icon or splash):

1. Bump `nativeVersion` in `hot-updater.config.ts` if the hash can't detect the change.
2. Run `npm run fingerprint` and commit `fingerprint.json`.
3. Ship a new store or APK build. Old binaries won't receive bundles built for the new fingerprint.

## OTA release numbers

Each OTA release has a number: the `version` in [package.json](package.json). It ships inside the JS bundle, so the Home screen's **Release** row changes with every OTA, while **App version** (`versionName`) only changes with a new APK.

- The number is `<versionName>.<n>`: APK `1.1` gets releases `1.1.1`, `1.1.2`… After `versionName` becomes `2.0`, the next release is `2.0.1`.
- `npm run ota:stage` bumps the number, deploys it to staging, and labels the bundle with it. With a clean git tree it also commits the bump and tags it `ota-<release>`. Push tags with `git push --follow-tags`.
- `npm run ota:prod` deploys the same number to production, without a bump. It refuses a release that was never deployed to staging, and warns when the code differs from that release's tag.
- `npm run ota:dev` deploys as `<release>-dev`, without a bump.
- A failed deploy, such as a fingerprint mismatch, restores the number.
- Set the number before a store build (`npm version 2.0.0 --no-git-tag-version`), so the APK's own JS shows `2.0.0`.

Release flow: commit, `npm run ota:stage`, test on a stage build, `npm run ota:prod`.

Rollback: `npm run ota:rollback -- 1.1.9` disables release `1.1.9` in production (add `stage` or `dev` for another channel). Phones on it go back to the previous release on their next launch.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run ota:stage` | Bump the release number, then deploy an Android OTA bundle to staging |
| `npm run ota:prod` / `ota:dev` | Deploy the current release to production / dev |
| `npm run ota:rollback -- <release> [stage]` | Disable a release, so phones go back to the previous one |
| `npx hot-updater deploy -p ios -c <channel> -f` | Deploy an iOS OTA bundle |
| `npm run ota:console` | Open the hot-updater console (bundles, rollback, insights) |
| `npm run fingerprint` | Regenerate `fingerprint.json` |
