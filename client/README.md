# VitaSync app

Expo SDK 58 with Expo Router. See the [main README](../README.md) for setup. See [ARCHITECTURE.md](../ARCHITECTURE.md) for how the app and server fit together.

- `app/(app)/`: the signed-in screens. Declare each new one in `_layout.tsx`, or it won't show.
- `components/kit.tsx`: buttons, fields, cards, sheets and text. Build screens from these.
- `constants/Colors.ts`: the light and dark palettes.
- `lib/`: the API client, sign-in, saved preferences, reminders and voice input. A `.web.ts` file replaces its namesake in the browser.
