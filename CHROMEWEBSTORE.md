# Chrome Web Store Metadata & Readiness Guide

> Single source of truth for Chrome Developer Dashboard submission for **RM Meesho Autofill**.

**Last Updated:** August 29, 2026  
**Extension Name:** RM Meesho Autofill  
**Version:** 1.3  
**Manifest Version:** 3  

---

## 📝 Store Listing Metadata

### Short Description (max 132 chars)
Save time listing products on Meesho. Autofill listing forms + AI-powered product title & description generator (Claude, GPT, Gemini).

### Detailed Description
RM Meesho Autofill is the ultimate productivity browser extension for Meesho sellers, listing managers, and e-commerce entrepreneurs.

STREAMLINE MEESHO CATALOG LISTING:
- Train listing profiles by clicking on form inputs on Meesho Supplier Portal.
- Fill listing forms in 1-click including sizes, pricing, MRP, inventory, and dropdown selections.
- Control execution with live visual feedback, fill status toasts, and a floating STOP AUTOFILL button.
- Export and import profile templates with conflict-aware merging for multi-account management.

MULTI-PROVIDER AI PRODUCT COPYWRITER:
- Generate 3 SEO-optimized title options (60-80 chars) and structured product descriptions (180-250 words) adhering strictly to Meesho search ranking recommendations.
- Works with product image upload (vision analysis) or brief text notes.
- Select from 5 leading AI providers: Anthropic Claude, OpenAI GPT-4o, Google Gemini, Groq, or Mistral AI.
- Multilingual support for English, Hindi, and Hinglish.

PRIVACY & SECURITY FIRST:
- All API keys are stored locally on your device in `chrome.storage.local`.
- No user data or credentials are sold or transmitted to third-party tracking servers.

---

## 🔒 Permissions & Host Permissions Justification

| Permission | Category | Plain-English Review Justification |
| :--- | :--- | :--- |
| `storage` | Permission | Required to save seller profiles, active AI provider preference, and API keys securely on the local browser instance. |
| `activeTab` | Permission | Required to grant temporary script execution access when the seller opens the extension popup on Meesho catalog listing pages. |
| `scripting` | Permission | Required to inject DOM selector helpers and autofill content scripts into the active Meesho listing form tab. |
| `tabs` | Permission | Required to verify the active tab URL match (`supplier.meesho.com`) before invoking capture or autofill routines. |
| `*://supplier.meesho.com/*` | Host Permission | Required to inspect form field elements, apply highlight overlays, and execute automated input population on Meesho supplier catalog pages. |
| `https://api.anthropic.com/*` | Host Permission | Required to send prompt requests to Anthropic Claude API when selected as the active AI provider. |
| `https://api.openai.com/*` | Host Permission | Required to send prompt requests to OpenAI GPT API when selected as the active AI provider. |
| `https://generativelanguage.googleapis.com/*` | Host Permission | Required to send prompt requests to Google Gemini API when selected as the active AI provider. |
| `https://api.groq.com/*` | Host Permission | Required to send prompt requests to Groq API when selected as the active AI provider. |
| `https://api.mistral.ai/*` | Host Permission | Required to send prompt requests to Mistral AI API when selected as the active AI provider. |

---

## 🛡️ Privacy & Data Usage Disclosures

- **Single Purpose**: Automate form listing inputs and generate product text copy for sellers on Meesho.
- **Data Collection**: No personal information, user tracking data, or browser history is collected, stored remotely, or transmitted.
- **Third-Party Sharing**: User-entered product descriptions or uploaded product photos are transmitted solely to the user's chosen AI provider API (Anthropic, OpenAI, Google, Groq, or Mistral) for generating listing text.
- **Local Storage**: API keys and saved profiles remain 100% local in `chrome.storage.local`.

---

## 📦 Store Assets Requirements

- **Icons**:
  - `icons/icon16.png` (16x16 px)
  - `icons/icon48.png` (48x48 px)
  - `icons/icon128.png` (128x128 px)
- **Screenshots Required**: At least one 1280x800 or 640x400 PNG screenshot of the popup UI and live autofill overlay.
- **Publishing Package Exclusions**: Exclude `.git/`, `.gitignore`, `CHROMEWEBSTORE.md`, and `scratch/` when creating the final publish `.zip` bundle.

---

## 📜 Version History

- **v1.3**: Added Multi-provider AI (Claude, GPT-4o, Gemini, Groq, Mistral AI), image vision analysis, 3 title choices, and profile import/export fixes.
- **v1.0**: Initial release with Meesho form capture and profile autofill.
