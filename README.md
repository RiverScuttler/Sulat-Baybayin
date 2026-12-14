# Sulat Baybayin — Flutter shell (original HTML UI, offline)

The original screens live unchanged in `assets/web/` (fonts, Font Awesome and d3 are bundled, so it works offline). Flutter wraps them in a WebView.

```bash
flutter create --platforms=android,ios --project-name sulat_baybayin .   # once
flutter pub get
flutter run                      # USB / wireless debugging, as before
flutter build apk --release      # installable APK -> build/app/outputs/flutter-apk/app-release.apk
flutter build appbundle          # for Google Play
```
If Android complains about minSdk, set `minSdk = 24` in `android/app/build.gradle(.kts)`.

Edit the UI by changing files in `assets/web/<screen>/index.html`; rebuild/hot-restart.
