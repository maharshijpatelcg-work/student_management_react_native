const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const appJsonPath = path.join(root, 'app.json');

if (!fs.existsSync(appJsonPath)) {
  console.error('app.json was not found. Run this script from your StudentManagementApp project root.');
  process.exit(1);
}

const requiredAssets = [
  'assets/images/icon.png',
  'assets/images/android-icon-foreground.png',
  'assets/images/android-icon-monochrome.png',
  'assets/images/splash-icon.png',
  'assets/images/favicon.png',
];

for (const asset of requiredAssets) {
  if (!fs.existsSync(path.join(root, asset))) {
    console.error(`Required branding asset is missing: ${asset}`);
    process.exit(1);
  }
}

const config = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
const expo = config.expo;
if (!expo) {
  console.error('The app.json file does not contain an expo configuration object.');
  process.exit(1);
}

const backupPath = `${appJsonPath}.before-insteva`;
if (!fs.existsSync(backupPath)) {
  fs.copyFileSync(appJsonPath, backupPath);
}

expo.name = 'Insteva';
expo.slug = 'insteva';
expo.scheme = 'insteva';
expo.version = expo.version || '1.0.0';
expo.description = 'Smarter Institutions. Better Experiences.';
expo.userInterfaceStyle = 'dark';
expo.icon = './assets/images/icon.png';

expo.android = expo.android || {};
expo.android.package = 'com.insteva.app';
expo.android.versionCode = expo.android.versionCode || 1;
expo.android.adaptiveIcon = {
  ...(expo.android.adaptiveIcon || {}),
  foregroundImage: './assets/images/android-icon-foreground.png',
  monochromeImage: './assets/images/android-icon-monochrome.png',
  backgroundColor: '#09090F',
};
delete expo.android.adaptiveIcon.backgroundImage;

expo.ios = expo.ios || {};
expo.ios.bundleIdentifier = 'com.insteva.app';

expo.web = expo.web || {};
expo.web.name = 'Insteva';
expo.web.shortName = 'Insteva';
expo.web.favicon = './assets/images/favicon.png';

const plugins = Array.isArray(expo.plugins) ? expo.plugins : [];
let splashPluginFound = false;
expo.plugins = plugins.map((plugin) => {
  if (Array.isArray(plugin) && plugin[0] === 'expo-splash-screen') {
    splashPluginFound = true;
    const previousOptions = plugin[1] || {};
    return [
      'expo-splash-screen',
      {
        ...previousOptions,
        image: './assets/images/splash-icon.png',
        imageWidth: 320,
        resizeMode: 'contain',
        backgroundColor: '#09090F',
        dark: {
          ...(previousOptions.dark || {}),
          image: './assets/images/splash-icon.png',
          backgroundColor: '#09090F',
        },
      },
    ];
  }
  return plugin;
});

if (!splashPluginFound) {
  expo.plugins.push([
    'expo-splash-screen',
    {
      image: './assets/images/splash-icon.png',
      imageWidth: 320,
      resizeMode: 'contain',
      backgroundColor: '#09090F',
      dark: {
        image: './assets/images/splash-icon.png',
        backgroundColor: '#09090F',
      },
    },
  ]);
}

fs.writeFileSync(appJsonPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
console.log('Insteva branding applied successfully.');
console.log('App name: Insteva');
console.log('Android package: com.insteva.app');
console.log('Splash: black background with centered Insteva mark and wordmark');
console.log('App icon: 1024x1024 with Android adaptive and monochrome variants');
console.log(`Original app.json backup: ${path.basename(backupPath)}`);
