# Signing key (sideload)

`nicotv.jks` is a self-signed key that keeps every APK build signed with the same identity, so a new APK installs over the previous one.
Password: `nicotv-sideload`, alias: `nicotv`. It is public on purpose and only meant for sideloading.

Want a private key? Create your own, then add these repository secrets: `ANDROID_KEYSTORE_BASE64` (base64 of the .jks), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`. The workflow uses them automatically.
(Switching keys means uninstalling the old APK once.)
