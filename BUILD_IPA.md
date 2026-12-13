# PowerScreen iOS build on Windows

Install Node.js compatible with the project's Expo SDK 57. From this directory:

```sh
npm run prepare:ipa
npm run eas:login
npm run ios:register
npm run build:ipa
```

The preparation command installs dependencies, including the offline SQLite, file system and crypto packages using Expo's SDK-aware installer. Repeat preparation if dependencies change. Register your iPhone using the EAS device registration link before building. Sign in to an Expo account with access to the existing project (owner siidayaans-team). EAS will prompt for Apple signing credentials; an active paid Apple Developer Program membership is normally required for ad hoc installation. Select your registered device when provisioning. Download the IPA from the build URL or install using the EAS installation page on the registered device. Enable Developer Mode if iOS requests it.

Subsequent builds: `npm run build:ipa`. For App Store/TestFlight signing instead: `npm run build:ios:store` (upload separately). If the existing Expo project is not yours, remove expo.owner and expo.extra.eas.projectId from app.json and run `npx eas-cli@latest init` to link your own project. Keep or change the bundle identifier as appropriate for your Apple account.

No cloud build or dependency installation was performed in the editing environment. Original SDK versions and offline app behavior are preserved. Verify any export compliance declarations before App Store submission. The app is an offline demo, not a production backend.
