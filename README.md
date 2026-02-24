# TamilVision 🔍
### AI-Powered Tamil Handwriting OCR

> Extract names and phone numbers from old handwritten Tamil notebooks using AI vision — entirely in your browser. No backend. No server. No data ever leaves your device.

**🌐 Live Demo:** https://harshadhanishsr.github.io/TamilScript-OCR/

---

## What It Does

Upload a photo of any handwritten Tamil contact notebook page. The AI reads the Tamil script, extracts every name and phone number — even from damaged, faded, or water-stained pages — and gives you a clean, editable Excel file.

```
📷 Photo of notebook page
        ↓
🔍 AI reads Tamil handwriting (Groq · Llama 4 Vision)
        ↓
📋 Editable contacts table (review & fix errors)
        ↓
📊 Download as Excel (.xlsx)
```

---

## Features

- 📸 **Upload any photo** — JPG, PNG, WEBP, HEIC (iPhone photos supported)
- 🧠 **AI Vision OCR** — Reads Tamil script using Llama 4 Scout Vision via Groq
- ✏️ **Inline editing** — Click any cell in the table to correct mistakes
- 🎯 **Confidence scoring** — Flags uncertain entries for human review
- 📊 **Excel export** — 3-sheet workbook: All Contacts / Needs Review / Summary
- 🔒 **100% private** — Your photos and API key never leave your browser
- 💸 **Completely free** — Uses Groq free tier, no credit card needed
- ⚡ **No backend** — Static app hosted on GitHub Pages

---

## Demo

| Upload Pages | Live Extraction | Review & Export |
|---|---|---|
| Drag & drop notebook photos | AI processes each page | Edit inline, download Excel |

---

## Getting Started

### 1. Get a Free Groq API Key
1. Go to [console.groq.com/keys](https://console.groq.com/keys)
2. Sign up free with Google — no credit card ever
3. Click **Create API Key**
4. Copy the key (starts with `gsk_`)

### 2. Open the App
Go to **https://harshadhanishsr.github.io/TamilVision/**

### 3. Upload & Extract
1. Paste your Groq API key
2. Upload your notebook page photos
3. Wait 10–20 seconds per page
4. Review the extracted contacts
5. Download your Excel file

---

## Run Locally

```bash
git clone https://github.com/harshadhanishsr/TamilScript-OCR
cd TamilScript-OCR
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| AI Vision | Groq API — Llama 4 Scout Vision |
| Image Processing | Canvas API + browser-image-compression |
| Data Table | TanStack Table v8 |
| State Management | Zustand |
| Excel Export | SheetJS |
| Animations | Framer Motion |
| Deployment | GitHub Pages + GitHub Actions |

---

## Architecture

This app has **zero backend**. Everything runs in the browser:

```
User's Browser
    ├── Image preprocessing  (Canvas API)
    ├── AI API call          (Groq — direct from browser)
    ├── State management     (Zustand — in memory only)
    ├── Excel generation     (SheetJS)
    └── File download        (Browser native)

GitHub Pages
    └── Serves static HTML + JS + CSS only
```

The user's API key is stored only in memory and disappears when the tab is closed.

---

## Project Structure

```
src/
├── components/
│   ├── ApiKeyGate.jsx      # API key entry screen
│   ├── Uploader.jsx        # Drag & drop image upload
│   ├── ProcessingQueue.jsx # Live processing status
│   ├── ReviewTable.jsx     # Editable contacts table
│   ├── ExportButton.jsx    # Excel download
│   └── ConfidenceBadge.jsx # High/Medium/Low/Fragment badges
├── lib/
│   ├── groqApi.js          # Groq API integration + OCR prompt
│   ├── imageUtils.js       # Image preprocessing pipeline
│   ├── excelExporter.js    # SheetJS Excel generation
│   └── phoneNormalizer.js  # Indian phone number cleaning
└── store/
    └── sessionStore.js     # Zustand state management
```

---

## Contributing

Pull requests are welcome! If you find an extraction error or want to improve Tamil OCR accuracy, open an issue.

---

## License

MIT — free to use, modify, and distribute.

---

