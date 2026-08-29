import { Auth } from "./auth-utils.js";
import { generateProductContent, PROVIDERS } from "./ai-generator.js";

document.addEventListener("DOMContentLoaded", async () => {
  // ── Existing autofill elements ─────────────────────────────────
  const authSection    = document.getElementById("auth-section");
  const appSection     = document.getElementById("app-section");
  const btnLogin       = document.getElementById("btnLogin");
  const btnVerify      = document.getElementById("btnVerify");
  const profileSelect  = document.getElementById("profileSelect");
  const btnNewProfile  = document.getElementById("btnNewProfile");
  const btnEditProfile = document.getElementById("btnEditProfile");
  const btnDelProfile  = document.getElementById("btnDeleteProfile");
  const btnCapture     = document.getElementById("btnCapture");
  const btnAutofill    = document.getElementById("btnAutofill");
  const btnExport      = document.getElementById("btnExport");
  const btnImport      = document.getElementById("btnImport");
  const importFile     = document.getElementById("importFile");
  const statusMsg      = document.getElementById("statusMessage");

  const CATALOG_RE = /\/panel\/v3\/new\/cataloging\/[^\/]+\/catalogs\/single\/(add|edit)/;
  let profiles = {};

  // ── AI elements ────────────────────────────────────────────────
  const aiUploadArea        = document.getElementById("aiUploadArea");
  const aiImageInput        = document.getElementById("aiImageInput");
  const aiPreviewImg        = document.getElementById("aiPreviewImg");
  const aiImagePreview      = document.getElementById("aiImagePreview");
  const aiUploadPlaceholder = document.getElementById("aiUploadPlaceholder");
  const aiRemoveImage       = document.getElementById("aiRemoveImage");
  const aiTextInput         = document.getElementById("aiTextInput");
  const aiLanguage          = document.getElementById("aiLanguage");
  const btnGenerateAI       = document.getElementById("btnGenerateAI");
  const aiOutput            = document.getElementById("aiOutput");
  const aiTitleBox1         = document.getElementById("aiTitleBox1");
  const aiTitleBox2         = document.getElementById("aiTitleBox2");
  const aiTitleBox3         = document.getElementById("aiTitleBox3");
  const aiDescBox           = document.getElementById("aiDescBox");
  const aiStatus            = document.getElementById("aiStatus");
  const aiProviderBadge     = document.getElementById("aiProviderBadge");
  const aiProviderIcon      = document.getElementById("aiProviderIcon");
  const aiProviderName      = document.getElementById("aiProviderName");
  const aiGoToKey           = document.getElementById("aiGoToKey");

  // Settings elements
  const providerCards  = document.querySelectorAll(".provider-card");
  const btnSaveApiKey  = document.getElementById("btnSaveApiKey");
  const apiKeyStatus   = document.getElementById("apiKeyStatus");

  let selectedImageFile = null;
  let activeProvider    = null; // currently selected provider id

  // ── PROVIDER ICONS ─────────────────────────────────────────────
  const PROVIDER_ICONS = { anthropic: "🟣", openai: "🟢", gemini: "🔵", groq: "⚡", mistral: "🌊" };

  // ── TABS ───────────────────────────────────────────────────────
  function initTabs() {
    const tabBtns   = document.querySelectorAll(".tab-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-tab");
        tabBtns.forEach((b) => b.classList.remove("tab-active"));
        tabPanels.forEach((p) => { p.classList.remove("panel-active"); p.style.display = "none"; });
        btn.classList.add("tab-active");
        const target = document.getElementById(targetId);
        if (target) { target.classList.add("panel-active"); target.style.display = "block"; }
      });
    });

    // "Change" link on AI panel → go to KEY tab
    aiGoToKey.addEventListener("click", () => {
      const keyBtn = document.querySelector('[data-tab="settings-panel"]');
      if (keyBtn) keyBtn.click();
    });
  }

  function switchToTab(tabId) {
    const btn = document.querySelector(`[data-tab="${tabId}"]`);
    if (btn) btn.click();
  }

  // ── PROVIDER CARDS ─────────────────────────────────────────────
  function initProviderCards() {
    providerCards.forEach((card) => {
      card.addEventListener("click", () => {
        const pid = card.getAttribute("data-provider");
        selectProvider(pid);
      });
    });
  }

  function selectProvider(pid) {
    activeProvider = pid;
    providerCards.forEach((card) => {
      const cpid  = card.getAttribute("data-provider");
      const badge = card.querySelector(".provider-selected-badge");
      const keyRow = card.querySelector(".provider-key-row");
      if (cpid === pid) {
        card.classList.add("card-selected");
        badge.style.display  = "inline-block";
        keyRow.style.display = "flex";
      } else {
        card.classList.remove("card-selected");
        badge.style.display  = "none";
        keyRow.style.display = "none";
      }
    });
    updateAIBadge(pid);
  }

  function updateAIBadge(pid) {
    if (!pid) {
      aiProviderIcon.textContent = "🤖";
      aiProviderName.textContent = "No provider set — go to ⚙ KEY";
      return;
    }
    aiProviderIcon.textContent = PROVIDER_ICONS[pid] || "🤖";
    aiProviderName.textContent = PROVIDERS[pid]?.name || pid;
  }

  // ── LOAD SAVED SETTINGS ────────────────────────────────────────
  async function loadSavedSettings() {
    const data = await chrome.storage.local.get([
      "rm_active_provider",
      "rm_key_anthropic", "rm_key_openai", "rm_key_gemini",
    ]);

    // Fill in any saved keys
    ["anthropic", "openai", "gemini"].forEach((pid) => {
      const saved = data[`rm_key_${pid}`];
      if (saved) {
        const input = document.querySelector(`.provider-key-input[data-provider="${pid}"]`);
        if (input) input.value = saved;
      }
    });

    // Restore selected provider
    if (data.rm_active_provider) {
      selectProvider(data.rm_active_provider);
    }
  }

  // ── SAVE API KEY ───────────────────────────────────────────────
  btnSaveApiKey.addEventListener("click", async () => {
    if (!activeProvider) {
      apiKeyStatus.textContent = "✗ Select a provider first";
      apiKeyStatus.style.color = "#d32f2f";
      return;
    }
    const input = document.querySelector(`.provider-key-input[data-provider="${activeProvider}"]`);
    const key = input?.value?.trim() || "";
    if (!key) {
      apiKeyStatus.textContent = "✗ Key cannot be empty";
      apiKeyStatus.style.color = "#d32f2f";
      return;
    }
    await chrome.storage.local.set({
      rm_active_provider: activeProvider,
      [`rm_key_${activeProvider}`]: key,
    });
    apiKeyStatus.textContent = `✓ ${PROVIDERS[activeProvider]?.name} key saved!`;
    apiKeyStatus.style.color = "#2e7d32";
    updateAIBadge(activeProvider);
    setTimeout(() => { apiKeyStatus.textContent = ""; }, 2500);
  });

  // ── IMAGE UPLOAD ───────────────────────────────────────────────
  aiUploadArea.addEventListener("click", () => {
    if (!selectedImageFile) aiImageInput.click();
  });
  aiImageInput.addEventListener("change", (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    selectedImageFile = file;
    aiPreviewImg.src = URL.createObjectURL(file);
    aiImagePreview.style.display   = "block";
    aiUploadPlaceholder.style.display = "none";
    ev.target.value = "";
  });
  aiRemoveImage.addEventListener("click", (ev) => {
    ev.stopPropagation();
    selectedImageFile = null;
    aiPreviewImg.src = "";
    aiImagePreview.style.display      = "none";
    aiUploadPlaceholder.style.display = "flex";
  });

  // ── AI GENERATE ────────────────────────────────────────────────
  btnGenerateAI.addEventListener("click", async () => {
    const textDesc = aiTextInput.value.trim();
    const language = aiLanguage.value;

    if (!selectedImageFile && !textDesc) {
      showAIStatus("Upload image or enter description!", true);
      return;
    }
    if (!activeProvider) {
      showAIStatus("Set API key in ⚙ KEY tab first!", true);
      return;
    }
    const keyData = await chrome.storage.local.get([`rm_key_${activeProvider}`]);
    const apiKey  = keyData[`rm_key_${activeProvider}`] || "";
    if (!apiKey) {
      showAIStatus(`No key for ${PROVIDERS[activeProvider]?.name}. Go to ⚙ KEY tab.`, true);
      return;
    }

    btnGenerateAI.disabled    = true;
    btnGenerateAI.textContent = "⏳ GENERATING...";
    aiOutput.style.display    = "none";
    showAIStatus("Calling AI… please wait", false);

    try {
      const result = await generateProductContent({ provider: activeProvider, apiKey, imageFile: selectedImageFile, textDesc, language });
      const titles = result.titles || [result.title || ""];
      aiTitleBox1.textContent = titles[0] || "";
      aiTitleBox2.textContent = titles[1] || "";
      aiTitleBox3.textContent = titles[2] || "";
      // highlight first by default
      document.querySelectorAll(".ai-title-option").forEach(el => el.classList.remove("ai-title-selected"));
      document.getElementById("aiTitleOption1").classList.add("ai-title-selected");
      aiDescBox.textContent   = result.description;
      aiOutput.style.display  = "block";
      aiStatus.textContent    = "";
      aiStatus.className      = "status-message";
    } catch (err) {
      showAIStatus("Error: " + err.message, true);
    } finally {
      btnGenerateAI.disabled    = false;
      btnGenerateAI.textContent = "✨ GENERATE WITH AI";
    }
  });

  // ── COPY BUTTONS ───────────────────────────────────────────────
  document.querySelectorAll(".ai-copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const box = document.getElementById(btn.getAttribute("data-target"));
      if (!box?.textContent) return;
      navigator.clipboard.writeText(box.textContent).then(() => {
        const orig = btn.textContent;
        btn.textContent = "✓ COPIED!";
        setTimeout(() => { btn.textContent = orig; }, 1500);
      });
    });
  });

  // ── TITLE COPY BUTTONS ─────────────────────────────────────────
  document.querySelectorAll(".ai-copy-title-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = btn.getAttribute("data-idx");
      const box = document.getElementById("aiTitleBox" + idx);
      if (!box?.textContent) return;
      navigator.clipboard.writeText(box.textContent).then(() => {
        const orig = btn.textContent;
        btn.textContent = "✓ COPIED!";
        setTimeout(() => { btn.textContent = orig; }, 1500);
      });
    });
  });

  // ── TITLE USE (SELECT) BUTTONS ─────────────────────────────────
  document.querySelectorAll(".ai-use-title-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = btn.getAttribute("data-idx");
      document.querySelectorAll(".ai-title-option").forEach(el => el.classList.remove("ai-title-selected"));
      document.getElementById("aiTitleOption" + idx).classList.add("ai-title-selected");
      const box = document.getElementById("aiTitleBox" + idx);
      if (!box?.textContent) return;
      // Try to autofill title field on the page
      const titleInput = document.querySelector('[data-field="title"]') || document.querySelector("#aiSelectedTitle");
      if (titleInput) titleInput.textContent = box.textContent;
      const orig = btn.textContent;
      btn.textContent = "✓ SELECTED!";
      setTimeout(() => { btn.textContent = orig; }, 1500);
    });
  });

  // ── STATUS HELPERS ─────────────────────────────────────────────
  function showStatus(text, isError = false) {
    statusMsg.textContent = text;
    statusMsg.className   = "status-message " + (isError ? "error" : "success");
    setTimeout(() => { statusMsg.textContent = ""; statusMsg.className = "status-message"; }, 3000);
  }
  function showAIStatus(text, isError = false) {
    aiStatus.textContent = text;
    aiStatus.className   = "status-message " + (isError ? "error" : "success");
    if (!isError) setTimeout(() => { aiStatus.textContent = ""; aiStatus.className = "status-message"; }, 3000);
  }

  // ── AUTH ───────────────────────────────────────────────────────
  async function grabTokenFromWebsite() {
    try {
      const tabs = await chrome.tabs.query({ url: "https://www.clevo.in/*" });
      for (const tab of tabs) {
        try {
          const results = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => localStorage.getItem("rm_token") });
          const token = results?.[0]?.result;
          if (token) { await Auth.saveJwtToken(token); return token; }
        } catch {}
      }
    } catch {}
    return null;
  }

  function showAuth() { authSection.style.display = "flex"; appSection.style.display = "none"; }

  function showApp() {
    authSection.style.display = "none";
    appSection.style.display  = "block";
    loadProfiles();
    initTabs();
    initProviderCards();
    loadSavedSettings();
  }

  if (await Auth.isAuthenticated()) {
    showApp();
    Auth.revalidateSession().then((valid) => { if (!valid) { showAuth(); showStatus("Session Expired. Please verify again.", true); } });
  } else {
    btnVerify.textContent = "Auto-checking...";
    await grabTokenFromWebsite();
    const result = await Auth.checkLicense();
    if (result.success) { showStatus("Auto-detected Login!", false); showApp(); }
    else {
      showAuth();
      const authTitle = document.getElementById("authTitle");
      if (result.message?.toLowerCase().includes("no active license")) {
        authTitle.textContent = "NO LICENSE FOUND"; authTitle.style.color = "#d32f2f";
        btnLogin.textContent = "BUY NOW - ₹1499"; btnLogin.classList.replace("btn-primary","btn-success");
        btnVerify.textContent = "CHECK AGAIN";
      } else { btnVerify.textContent = "VERIFY LICENSE"; }
    }
  }

  btnLogin.addEventListener("click", () => {
    btnLogin.textContent.toLowerCase().includes("buy") ? chrome.tabs.create({ url: "#" }) : Auth.login();
  });
  btnVerify.addEventListener("click", async () => {
    btnVerify.textContent = "Checking..."; btnVerify.disabled = true;
    await grabTokenFromWebsite();
    const result = await Auth.checkLicense();
    const authTitle = document.getElementById("authTitle");
    if (result.success) { showStatus("Verified! Welcome."); setTimeout(showApp, 1000); }
    else if (result.message?.toLowerCase().includes("no active license")) {
      showStatus("Account found, but no license.", true);
      authTitle.textContent = "NO LICENSE FOUND"; authTitle.style.color = "var(--accent-danger)";
      btnLogin.textContent = "BUY NOW - ₹1499"; btnLogin.classList.add("btn-success"); btnLogin.classList.remove("btn-primary");
      btnVerify.textContent = "Check Again"; btnVerify.disabled = false;
    } else {
      showStatus("Login Required.", true);
      authTitle.textContent = "LICENSE REQUIRED"; authTitle.style.color = "";
      btnLogin.textContent = "LOG IN / BUY"; btnLogin.classList.add("btn-primary"); btnLogin.classList.remove("btn-success");
      btnVerify.textContent = "VERIFY LICENSE"; btnVerify.disabled = false;
    }
  });

  // ── PROFILES ───────────────────────────────────────────────────
  async function loadProfiles() {
    const data = await chrome.storage.local.get(["profiles","lastSelectedProfileId"]);
    profiles = data.profiles || {};
    profileSelect.innerHTML = '<option value="" disabled>-- Choose --</option>';
    Object.keys(profiles).forEach((id) => {
      const opt = document.createElement("option");
      opt.value = id; opt.textContent = profiles[id].name;
      profileSelect.appendChild(opt);
    });
    if (data.lastSelectedProfileId && profiles[data.lastSelectedProfileId]) profileSelect.value = data.lastSelectedProfileId;
    else if (Object.keys(profiles).length > 0) profileSelect.selectedIndex = 1;
  }
  async function saveProfiles() { await chrome.storage.local.set({ profiles }); }
  function rememberSelection() { chrome.storage.local.set({ lastSelectedProfileId: profileSelect.value }); }

  async function ensureContentScript(tabId, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try { const r = await chrome.tabs.sendMessage(tabId, { action: "PING" }); if (r?.ready) return { ready: true }; }
      catch { if (i < retries - 1) await new Promise(r => setTimeout(r, 500)); }
    }
    try {
      await chrome.scripting.executeScript({ target: { tabId }, files: ["selector-utils.js","content.js"] });
      await new Promise(r => setTimeout(r, 300));
      const r = await chrome.tabs.sendMessage(tabId, { action: "PING" });
      if (r?.ready) return { ready: true };
    } catch {}
    return { ready: false };
  }

  btnNewProfile.addEventListener("click", async () => {
    const name = prompt("ENTER PROFILE NAME:"); if (!name) return;
    const id = "profile_" + Date.now();
    profiles[id] = { name, fields: [] };
    await saveProfiles(); await loadProfiles(); profileSelect.value = id; rememberSelection();
    showStatus(`CREATED: ${name}`);
  });
  btnDelProfile.addEventListener("click", async () => {
    const id = profileSelect.value; if (!id) return;
    if (!confirm(`DELETE "${profiles[id].name}"?`)) return;
    delete profiles[id]; await saveProfiles(); await loadProfiles(); showStatus("DELETED!");
  });
  btnEditProfile.addEventListener("click", async () => {
    const id = profileSelect.value; if (!id) return;
    const newName = prompt("NEW NAME:", profiles[id].name);
    if (!newName || newName === profiles[id].name) return;
    profiles[id].name = newName; await saveProfiles(); await loadProfiles(); profileSelect.value = id; showStatus("RENAMED!");
  });
  btnCapture.addEventListener("click", async () => {
    const id = profileSelect.value; if (!id) return showStatus("SELECT A PROFILE FIRST!", true);
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url?.includes("supplier.meesho.com")) return showStatus("GO TO MEESHO SUPPLIER!", true);
    if (!CATALOG_RE.test(new URL(tab.url).pathname)) return showStatus("GO TO CATALOG PAGE!", true);
    showStatus("Loading...");
    const result = await ensureContentScript(tab.id);
    if (!result.ready) return showStatus("REFRESH THE PAGE!", true);
    try { await chrome.tabs.sendMessage(tab.id, { action: "START_CAPTURE", profileId: id }); window.close(); }
    catch { showStatus("ERROR! TRY AGAIN", true); }
  });
  btnAutofill.addEventListener("click", async () => {
    const id = profileSelect.value; if (!id) return showStatus("SELECT A PROFILE FIRST!", true);
    const profile = profiles[id];
    if (!profile?.fields?.length) return showStatus("NO FIELDS SAVED!", true);
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url?.includes("supplier.meesho.com")) return showStatus("GO TO MEESHO SUPPLIER!", true);
    if (!CATALOG_RE.test(new URL(tab.url).pathname)) return showStatus("GO TO CATALOG PAGE!", true);
    showStatus("Loading...");
    const result = await ensureContentScript(tab.id);
    if (!result.ready) return showStatus("REFRESH THE PAGE!", true);
    try { await chrome.tabs.sendMessage(tab.id, { action: "AUTOFILL", data: profile }); showStatus("AUTOFILL STARTED..."); }
    catch { showStatus("ERROR! TRY AGAIN", true); }
  });
  btnExport.addEventListener("click", () => {
    if (!Object.keys(profiles).length) return showStatus("NO PROFILES TO EXPORT!", true);
    const blob = new Blob([JSON.stringify(profiles, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `rm-profiles-${Date.now()}.json`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    showStatus("EXPORTED!");
  });
  btnImport.addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", function (e) {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (typeof imported !== "object") throw new Error();
        const existingCount = Object.keys(profiles).length;
        const importCount   = Object.keys(imported).length;
        let mode = "replace";
        if (existingCount > 0) mode = confirm(`You have ${existingCount} existing profiles.\n\nOK = MERGE\nCancel = REPLACE`) ? "merge" : "replace";
        if (mode === "merge") {
          for (const [id, profile] of Object.entries(imported)) {
            profiles[profiles[id] ? "profile_"+Date.now()+"_"+Math.random().toString(36).substr(2,5) : id] = profile;
          }
        } else { profiles = imported; }
        await saveProfiles(); await loadProfiles(); showStatus(`IMPORTED ${importCount} PROFILES!`);
      } catch { showStatus("INVALID FILE!", true); }
    };
    reader.readAsText(file); e.target.value = "";
  });
  profileSelect.addEventListener("change", rememberSelection);
});
