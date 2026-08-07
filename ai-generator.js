/**
 * AI Generator Module — Multi-Provider
 * Supports: Anthropic Claude, OpenAI GPT-4o, Google Gemini
 */

const PROVIDERS = {
  anthropic: {
    name: "Anthropic Claude",
    url: "https://api.anthropic.com/v1/messages",
    model: "claude-opus-4-6",
    keyHint: "sk-ant-api03-...",
    docUrl: "https://console.anthropic.com/",
  },
  openai: {
    name: "OpenAI GPT-4o",
    url: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o",
    keyHint: "sk-proj-...",
    docUrl: "https://platform.openai.com/api-keys",
  },
  gemini: {
    name: "Google Gemini",
    // Use v1 (stable) not v1beta, and gemini-2.0-flash-exp or gemini-1.5-flash-latest
    url: "https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash-latest:generateContent",
    model: "gemini-1.5-flash-latest",
    keyHint: "AIzaSy...",
    docUrl: "https://aistudio.google.com/app/apikey",
  },
  groq: {
    name: "Groq (FREE)",
    url: "https://api.groq.com/openai/v1/chat/completions",
    model: "llama-3.3-70b-versatile",
    keyHint: "gsk_...",
    docUrl: "https://console.groq.com/keys",
  },
  mistral: {
    name: "Mistral AI (FREE)",
    url: "https://api.mistral.ai/v1/chat/completions",
    model: "mistral-small-latest",
    keyHint: "...",
    docUrl: "https://console.mistral.ai/api-keys",
  },
};

export { PROVIDERS };

// ── Helpers ─────────────────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ base64: reader.result.split(",")[1], mediaType: file.type });
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });
}

function buildPrompt(textDesc, language, hasImage) {
  let prompt = `You are a top-rated Meesho SEO expert and product copywriter with deep knowledge of how Indian shoppers search on e-commerce platforms. Write all output in ${language}.`;

  if (hasImage) prompt += "\nA product image is provided — study it carefully: identify the product type, color, fabric/material, pattern, style, gender/age target, and any visible branding or special features.";
  if (textDesc) prompt += `\nSeller-provided product info: "${textDesc}"`;

  prompt += `

Your task is to generate a HIGH-CONVERTING, SEO-OPTIMIZED Meesho product listing.

TITLE RULES (follow strictly):
- Length: 60-80 characters (never exceed 80)
- Structure: [Primary Keyword] + [Color/Print] + [Material] + [Style/Occasion] + [Target Audience]
- Lead with the MOST SEARCHED keyword (e.g. "Women Kurti", "Men T-Shirt", "Baby Frock")
- Include: color, fabric/material, style, gender, and occasion where applicable
- Use Title Case (capitalize each important word)
- NO emojis, NO special characters, NO ALL CAPS
- NO filler words like "Best", "Amazing", "Superb", "Top Quality"
- Example good title: "Women Floral Cotton Kurti Casual Summer Wear Ethnic Dress"

DESCRIPTION RULES (follow strictly):
- Total length: 180-250 words
- Language: ${language} (natural, easy to read)
- Structure MUST follow this exact order:
  1. OPENING LINE (1 sentence): Hook with the product strongest benefit. Naturally include the primary keyword.
  2. KEY FEATURES (6-8 bullet points using the bullet character):
     - Material and fabric quality
     - Color, print, pattern details
     - Fit, sizing and comfort
     - Occasion or use-case (casual, festive, office, gym, etc.)
     - Care instructions (machine wash or hand wash)
     - Package contents
     - Any unique selling point (pockets, stretchable, anti-wrinkle, etc.)
     - Target audience (women/men/kids, age group if relevant)
  3. SEO KEYWORD LINE (1 sentence): Naturally weave in 4-6 high-search keywords relevant to this product.
  4. CLOSING CTA (1 sentence): Encourage the buyer to add to cart. Keep it warm and confident.

SEO KEYWORD STRATEGY:
- Think about what Indian shoppers type on Meesho/Flipkart/Amazon
- Include long-tail keywords: e.g. "ethnic wear for women", "cotton kurti for daily wear"
- Sprinkle keywords naturally, do NOT stuff them
- Use synonyms and related terms buyers actually search for

Reply ONLY as valid JSON, no markdown, no explanation, nothing else:
{"titles": ["Title Option 1 here", "Title Option 2 here", "Title Option 3 here"], "description": "..."}

Each title must be DIFFERENT — vary the keyword order, style angle, or occasion focus so the seller has 3 genuinely distinct choices.`;
  return prompt;
}

function parseAIResponse(text) {
  try {
    const clean = text.replace(/```json|```/gi, "").trim();
    const parsed = JSON.parse(clean);
    // New format: titles array
    if (Array.isArray(parsed.titles) && parsed.titles.length && parsed.description) {
      return { titles: parsed.titles.slice(0, 3), description: parsed.description };
    }
    // Legacy single title fallback
    if (parsed.title && parsed.description) {
      return { titles: [parsed.title], description: parsed.description };
    }
  } catch {}
  // fallback regex for titles array
  const titlesMatch = text.match(/"titles"\s*:\s*\[([^\]]+)\]/);
  const descMatch   = text.match(/"description"\s*:\s*"([\s\S]+?)(?:"\s*}|",)/);
  if (titlesMatch && descMatch) {
    const titles = [...titlesMatch[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
    return { titles, description: descMatch[1].replace(/\\n/g, "\n") };
  }
  // last resort: single title
  const titleMatch = text.match(/"title"\s*:\s*"([^"]+)"/);
  if (titleMatch && descMatch) {
    return { titles: [titleMatch[1]], description: descMatch[1].replace(/\\n/g, "\n") };
  }
  throw new Error("Could not parse AI response. Try again.");
}

// ── Anthropic ────────────────────────────────────────────────────
async function callAnthropic({ apiKey, imageFile, textDesc, language }) {
  const contentParts = [];
  if (imageFile) {
    const { base64, mediaType } = await fileToBase64(imageFile);
    contentParts.push({ type: "image", source: { type: "base64", media_type: mediaType, data: base64 } });
  }
  contentParts.push({ type: "text", text: buildPrompt(textDesc, language, !!imageFile) });

  const res = await fetch(PROVIDERS.anthropic.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({ model: PROVIDERS.anthropic.model, max_tokens: 1024, messages: [{ role: "user", content: contentParts }] }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Anthropic error ${res.status}`);
  }
  return parseAIResponse((await res.json())?.content?.[0]?.text || "");
}

// ── OpenAI ───────────────────────────────────────────────────────
async function callOpenAI({ apiKey, imageFile, textDesc, language }) {
  const userContent = [];
  if (imageFile) {
    const { base64, mediaType } = await fileToBase64(imageFile);
    userContent.push({ type: "image_url", image_url: { url: `data:${mediaType};base64,${base64}` } });
  }
  userContent.push({ type: "text", text: buildPrompt(textDesc, language, !!imageFile) });

  const res = await fetch(PROVIDERS.openai.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
    body: JSON.stringify({ model: PROVIDERS.openai.model, max_tokens: 1024, messages: [{ role: "user", content: userContent }] }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `OpenAI error ${res.status}`);
  }
  return parseAIResponse((await res.json())?.choices?.[0]?.message?.content || "");
}

// ── Gemini ───────────────────────────────────────────────────────
async function callGemini({ apiKey, imageFile, textDesc, language }) {
  // Try multiple model names in order until one works
  const modelsToTry = [
    "gemini-1.5-flash-latest",
    "gemini-1.5-flash",
    "gemini-2.0-flash",
    "gemini-pro",
  ];

  const parts = [];
  if (imageFile) {
    const { base64, mediaType } = await fileToBase64(imageFile);
    parts.push({ inline_data: { mime_type: mediaType, data: base64 } });
  }
  parts.push({ text: buildPrompt(textDesc, language, !!imageFile) });

  const body = JSON.stringify({
    contents: [{ parts }],
    generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
  });

  let lastError = "";
  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });

      const data = await res.json();

      if (!res.ok) {
        // If model not found, try next model
        const msg = data?.error?.message || "";
        if (msg.includes("not found") || msg.includes("not supported") || res.status === 404) {
          lastError = msg;
          continue; // try next model
        }
        // Other errors (bad key, quota, etc.) — throw immediately
        throw new Error(msg || `Gemini error ${res.status}`);
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!text) throw new Error("Empty response from Gemini.");
      return parseAIResponse(text);

    } catch (err) {
      // If it's a network error or non-model error, throw immediately
      if (!err.message.includes("not found") && !err.message.includes("not supported")) {
        throw err;
      }
      lastError = err.message;
    }
  }

  throw new Error(`All Gemini models failed. Last error: ${lastError}`);
}

// ── Groq (OpenAI-compatible API — FREE tier) ─────────────────────
async function callGroq({ apiKey, imageFile, textDesc, language }) {
  // Groq does NOT support image input on free models; use text prompt only
  const promptText = buildPrompt(textDesc, language, false);

  const res = await fetch(PROVIDERS.groq.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: PROVIDERS.groq.model,
      max_tokens: 1024,
      messages: [{ role: "user", content: promptText }],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Groq error ${res.status}`);
  }
  return parseAIResponse((await res.json())?.choices?.[0]?.message?.content || "");
}

// ── Mistral (FREE tier) ──────────────────────────────────────────
async function callMistral({ apiKey, imageFile, textDesc, language }) {
  const userContent = [];
  if (imageFile) {
    const { base64, mediaType } = await fileToBase64(imageFile);
    userContent.push({ type: "image_url", image_url: `data:${mediaType};base64,${base64}` });
  }
  userContent.push({ type: "text", text: buildPrompt(textDesc, language, !!imageFile) });

  const res = await fetch(PROVIDERS.mistral.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: PROVIDERS.mistral.model,
      max_tokens: 1024,
      messages: [{ role: "user", content: userContent }],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Mistral error ${res.status}`);
  }
  return parseAIResponse((await res.json())?.choices?.[0]?.message?.content || "");
}

// ── Main export ──────────────────────────────────────────────────
export async function generateProductContent({ provider, apiKey, imageFile, textDesc, language }) {
  if (!apiKey?.trim()) throw new Error("API key is empty. Set it in ⚙ KEY tab.");
  if (!imageFile && !textDesc?.trim()) throw new Error("Upload an image or enter a product description.");

  switch (provider) {
    case "anthropic": return callAnthropic({ apiKey, imageFile, textDesc, language });
    case "openai":    return callOpenAI({ apiKey, imageFile, textDesc, language });
    case "gemini":    return callGemini({ apiKey, imageFile, textDesc, language });
    case "groq":      return callGroq({ apiKey, imageFile, textDesc, language });
    case "mistral":   return callMistral({ apiKey, imageFile, textDesc, language });
    default: throw new Error("Unknown provider: " + provider);
  }
}
