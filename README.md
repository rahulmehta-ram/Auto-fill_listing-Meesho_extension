# RM Meesho Listing Autofill & Multi-AI Generator

> A Manifest V3 Chrome Extension designed for Meesho sellers to automate product catalog listings, capture & fill form profiles instantly, and generate SEO-optimized product titles and descriptions using multi-provider AI (Claude, GPT-4o, Gemini, Groq, and Mistral AI).

---

## 🚀 Overview

Listing products on the Meesho Supplier Portal can be tedious and repetitive. **RM Meesho Autofill** accelerates catalog creation by:
1. **Capturing & Saving Field Templates**: Train custom listing profiles by visually clicking fields on the Meesho listing page.
2. **Instant Single-Click Autofill**: Automatically populate complex listing forms, including size-specific rows (`SIZE:...`) and Material-UI search dropdowns, with floating status indicators and a emergency STOP option.
3. **Multi-Provider AI Content Generator**: Generate 3 high-converting title choices and structured, bulleted product descriptions customized for Indian shoppers (in English, Hindi, or Hinglish) using your choice of top AI models.

---

## ✨ Key Features

### ⚡ Form Capture & 1-Click Autofill
- **Visual Capture Mode (`► CAPTURE`)**: Interactively click form inputs on Meesho catalog pages (`/panel/v3/new/cataloging/...`) to map and save input values to named profiles.
- **Smart Selector Resolution**: `selector-utils.js` dynamically computes stable selectors handling standard HTML inputs, textareas, native selects, Material UI dropdowns, and size matrix rows.
- **Automated Dropdown Navigation**: Automatically opens, searches, and selects options in React/MUI comboboxes.
- **Visual Feedback & Controls**: Highlights filled elements in real time, displays status toasts, and provides a floating `STOP AUTOFILL` control button on the page.
- **Profile Backup & Restore**: Export profiles to JSON files or import existing profiles with conflict-aware merging options.

### 🤖 Multi-Provider AI Product Content Generator
- **5 Supported AI Providers**:
  - 🟣 **Anthropic Claude** (`claude-opus-4-6`)
  - 🟢 **OpenAI** (`gpt-4o`)
  - 🔵 **Google Gemini** (`gemini-1.5-flash-latest`)
  - ⚡ **Groq** (`llama-3.3-70b-versatile`) — FREE tier support
  - 🌊 **Mistral AI** (`mistral-small-latest`) — FREE tier support
- **Multimodal Vision & Text Processing**: Upload product photos to let AI analyze color, fabric, pattern, and style, or provide brief text notes.
- **SEO Engineered for Indian E-Commerce**: Generates titles (60–80 characters) and structured descriptions adhering strictly to Meesho search algorithm recommendations.
- **Languages**: Supports English, Hindi, and Hinglish output.
- **Title Selection & Clipboard Controls**: View 3 distinct title variations with 1-click `COPY` and `USE` actions.

### 🔒 Privacy & Local Security
- **100% Local Storage**: All API keys and profiles are stored securely in your browser's `chrome.storage.local`.
- **Direct API Communication**: Extension communicates directly with official API endpoints — no intermediary tracking servers.

---

## 🛠️ Permissions & Required Configuration

| Permission / Host | Type | Justification |
| :--- | :--- | :--- |
| `storage` | Permission | Persists user profiles, selected AI provider, and API keys locally. |
| `activeTab` | Permission | Enables interaction with the active tab when clicking extension action buttons. |
| `scripting` | Permission | Injects `selector-utils.js` and `content.js` into Meesho listing pages dynamically. |
| `tabs` | Permission | Verifies active page URLs (`supplier.meesho.com`) before starting capture/autofill. |
| `*://supplier.meesho.com/*` | Host Permission | Required to run capture and autofill content scripts on Meesho listing forms. |
| `https://api.anthropic.com/*` | Host Permission | Required for calling Anthropic Claude API for AI generation. |
| `https://api.openai.com/*` | Host Permission | Required for calling OpenAI GPT API for AI generation. |
| `https://generativelanguage.googleapis.com/*` | Host Permission | Required for calling Google Gemini API for AI generation. |
| `https://api.groq.com/*` | Host Permission | Required for calling Groq API for AI generation. |
| `https://api.mistral.ai/*` | Host Permission | Required for calling Mistral AI API for AI generation. |

---

## 💻 Installation & Setup

1. **Clone or Download the Repository**:
   ```bash
   git clone https://github.com/rahulmehta-ram/Auto-fill_listing-Meesho_extension.git
   ```
2. **Load into Google Chrome**:
   - Open Chrome and navigate to `chrome://extensions/`.
   - Enable **Developer mode** (toggle in the top-right corner).
   - Click **Load unpacked**.
   - Select the directory containing this project (`meesho-ext-Autofill`).

3. **Configure Your AI API Key**:
   - Click the extension icon in the Chrome toolbar.
   - Open the **⚙ KEY** tab.
   - Select your preferred AI provider (e.g. Google Gemini, OpenAI, Claude, Groq, or Mistral).
   - Enter your API key and click **💾 SAVE**.

---

## 📖 Usage Guide

### 1. Training & Creating an Autofill Profile
1. Navigate to the Meesho Supplier single catalog listing page:
   `https://supplier.meesho.com/panel/v3/new/cataloging/.../catalogs/single/add`
2. Open the extension popup, click **+ NEW**, and enter a profile name (e.g. *"Cotton Kurti Profile"*).
3. Click **► CAPTURE**.
4. Hover over form fields on Meesho; click any input or dropdown to record its selector and target value.
5. Click **✕ Stop Capture** (or press `ESC`) when finished.

### 2. Running Autofill
1. Open a new Meesho single catalog listing page.
2. Select your saved profile from the dropdown in the **⚡ FILL** tab.
3. Click **▶▶ AUTOFILL**.
4. The extension will scroll to and fill each mapped field automatically. Click **⬛ STOP AUTOFILL** on page to halt at any point.

### 3. Generating AI Product Titles & Descriptions
1. Open the **🤖 AI GEN** tab in the extension.
2. (Optional) Upload a product image or enter brief notes (e.g., *"Red cotton kurti with zari embroidery"*).
3. Choose the output language (English / Hindi / Hinglish).
4. Click **✨ GENERATE WITH AI**.
5. Select your preferred title option using **✔ USE** or **⎘ COPY** the title and description.

---

## 📂 Project Structure

```
meesho-ext-Autofill/
├── manifest.json         # Extension Manifest V3 configuration
├── background.js         # Service worker handling background profile storage
├── content.js            # Content script for form highlight, capture, and autofill execution
├── selector-utils.js     # DOM utility functions for stable selector generation & size extraction
├── ai-generator.js       # Multi-provider AI module (Claude, GPT-4o, Gemini, Groq, Mistral)
├── popup.html            # Main extension interface layout (Tabbed UI)
├── popup.js              # UI controller managing profiles, AI generation, and settings
├── styles.css            # Retro neon styling and responsive layout system
├── auth-utils.js         # License & token helper utilities
├── auth-styles.css       # License modal styling
├── icons/                # Extension icon assets (16x16, 48x48, 128x128)
└── .gitignore            # Git exclusion definitions
```

---

## 🔒 Security & Privacy

- No user data or listing details are collected or sent to external analytical servers.
- API keys reside solely in `chrome.storage.local` on the seller's browser instance.

---

## 📄 License

Copyright © 2026 Rahul Mehta. All rights reserved.
