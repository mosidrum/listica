# Product Upload App

A React Native (Expo) mobile application for managing a local product catalog. Supports adding up to 5 products, each with a name, price, and image. All state is managed in-memory — no backend, no EAS, no Firebase required.

---

## Prerequisites

- Node.js 18+
- Java Development Kit (JDK) 17 (required by Gradle)
- Android SDK with build tools (set `ANDROID_HOME` environment variable)
- Expo CLI: `npm install -g expo-cli` (or use `npx`)

---

## Development

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npx expo start
```

Run tests:

```bash
npm test
```

---

## Building a Release APK (without EAS)

### Step 1 — Generate native Android project files

Run `expo prebuild` to generate the `android/` directory from the Expo managed config in `app.json`:

```bash
npx expo prebuild --platform android
```

> This only needs to be run once (or again after changing native config in `app.json`).
> The generated `android/` directory can be committed to version control or kept local.

### Step 2 — Build the release APK

```bash
cd android
./gradlew assembleRelease
```

On Windows use `gradlew.bat assembleRelease` instead.

The signed APK will be output to:

```
android/app/build/outputs/apk/release/app-release.apk
```

### No EAS or backend required

- This build uses only local Gradle tooling — no Expo EAS, no remote build service.
- The app has no backend dependency; all product data is stored in-memory for the session.

---

## Signing Configuration

Before running `assembleRelease` you need a keystore and a signing config in `android/app/build.gradle`.

### Generate a keystore

```bash
keytool -genkeypair -v \
  -keystore android/app/release.keystore \
  -alias product-upload-app \
  -keyalg RSA -keysize 2048 \
  -validity 10000
```

### Configure signing in `android/app/build.gradle`

After running `expo prebuild`, open `android/app/build.gradle` and add/update the signing config as shown below:

```groovy
android {
    // ... existing config ...

    signingConfigs {
        release {
            storeFile file("release.keystore")
            storePassword System.getenv("KEYSTORE_PASSWORD") ?: "your-store-password"
            keyAlias "product-upload-app"
            keyPassword System.getenv("KEY_PASSWORD") ?: "your-key-password"
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro"
        }
    }
}
```

> **Security note:** Do not hard-code passwords in `build.gradle`. Use environment variables (`KEYSTORE_PASSWORD`, `KEY_PASSWORD`) or a `keystore.properties` file that is excluded from version control.

### Using a `keystore.properties` file (recommended)

Create `android/keystore.properties` (add this file to `.gitignore`):

```properties
storePassword=your-store-password
keyPassword=your-key-password
keyAlias=product-upload-app
storeFile=release.keystore
```

Then load it at the top of `android/app/build.gradle`:

```groovy
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

android {
    signingConfigs {
        release {
            storeFile file(keystoreProperties['storeFile'])
            storePassword keystoreProperties['storePassword']
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro"
        }
    }
}
```

---

## App Configuration

Key fields in `app.json`:

| Field | Value |
|---|---|
| `android.package` | `com.productuploadapp` |
| `android.versionCode` | `1` |
| `version` | `1.0.0` |

Increment `versionCode` by 1 for each new release uploaded to the Play Store.
