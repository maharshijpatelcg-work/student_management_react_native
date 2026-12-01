INSTEVA BRANDING ASSETS
=======================

Brand: Insteva
Tagline: Smarter Institutions. Better Experiences.
Visual direction: black + royal purple, geometric graduation-cap/orbit mark.

Included assets:
- assets/images/icon.png (1024x1024 main app icon)
- assets/images/android-icon-foreground.png (1024x1024 transparent adaptive foreground)
- assets/images/android-icon-monochrome.png (1024x1024 monochrome adaptive icon)
- assets/images/splash-icon.png (1024x1024 transparent splash composition)
- assets/images/favicon.png (96x96 web favicon)

To apply these to the existing Expo project:
1. Extract the ZIP into the StudentManagementApp project root, merging the assets folder.
2. Run: node configure-insteva.cjs
3. Run: npx expo config --type public
4. Run: npx expo lint
5. Rebuild the Android APK to see the native icon and splash screen changes.

The script keeps the rest of app.json intact and saves an app.json.before-insteva backup.
The Android application ID is set to com.insteva.app. Treat this as a stable identifier before publishing.
