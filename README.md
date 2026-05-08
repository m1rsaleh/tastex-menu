# TASTEX Menu

Vanilla JS QR Menu for restaurants - PWA enabled.

## Features

- 🌍 Multilingual (DE/TR/EN/AR)
- 🛡️ Allergen filter (EU 14 allergens)
- 🎨 Dark luxury theme
- 📱 PWA - works offline
- 🎭 Layer animation (Chaidan-style)
- 🔍 Real-time search
- 📂 Category filtering

## Setup

No build required - pure Vanilla JS!

```bash
# Serve with any static server
python3 -m http.server 8000
# or
npx serve .
```

Open `http://localhost:8000?slug=your-restaurant-slug`

## URL Parameters

- `?slug=restaurant-slug` - Restaurant identifier (required)
- `?t=5` - Table number (optional)
- `?lang=de` - Language (de/tr/en/ar, default: de)

## PWA

- Offline support via Service Worker
- Add to home screen
- 24h cache expiry

## Tech Stack

- Vanilla JavaScript (ES6+)
- CSS3 (custom properties, animations)
- Service Worker API
- Fetch API

## License

Proprietary
