# IT Stock Checker

A single-page front-end app for sorting mixed IT equipment inventory with a physical barcode scanner. Looks up a serial number in a Google Sheet and displays the result in large, readable text.

## How it works

A physical barcode scanner (keyboard wedge) scans a QR code on each PC. The QR code encodes `serial,model,warranty`. The app extracts the serial number, matches it against a Google Sheet published as CSV, and shows the configured target column (default: **PÔLE**) in large text on screen.

## Stack

- **Vite** + **React**
- **Tailwind CSS v4** (via `@tailwindcss/vite`)
- **PapaParse** — client-side CSV fetch & parse, no backend or API key needed

## Local development

```bash
cp .env.example .env.local
# edit .env.local and fill in VITE_PUBLIC_SHEET_URL
npm install
npm run dev
```

## Environment variable

| Variable | Description |
|----------|-------------|
| `VITE_PUBLIC_SHEET_URL` | Google Sheet CSV export URL (see below) |

**How to get the URL:**
1. In Google Sheets → **File → Share → Publish to web**
2. Select your tab, choose **CSV** format, click **Publish**
3. Copy the URL — it looks like `https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv`

The URL is baked into the JS bundle at build time and is never shown in the UI.

## Deploying to Vercel

1. Push this repo to GitHub.
2. In Vercel → **New Project**, import the repo (Vite is auto-detected).
3. Before deploying, go to **Settings → Environment Variables** and add `VITE_PUBLIC_SHEET_URL` with your sheet URL.
4. Deploy. Done.

## In-app configuration

Click the **Settings** gear (top right) to configure:

| Setting | Description |
|---------|-------------|
| **Sheet Tab GID** | The number after `#gid=` in the sheet URL. Leave blank for the first tab. |
| **Target Column** | The column value to display after a successful scan. Default: `PÔLE`. |

Settings are saved in `localStorage` and persist across page reloads.

## QR code format

```
<serial_number>,<model_number>,<warranty_number>
```

Only the serial number (first segment before the first comma) is used for the lookup. It is matched against the **S/N** column in the sheet.
