async function handleSaveField(e) {
  try {
    const { profileId: r, field: t } = e;
    if (!r || !t) return !1;
    let s = (await chrome.storage.local.get(["profiles"])).profiles || {};
    if (!s[r]) return !1;
    const i = s[r].fields.findIndex((e) => e.selector === t.selector);
    return (
      i > -1 ? (s[r].fields[i] = t) : s[r].fields.push(t),
      await chrome.storage.local.set({ profiles: s }),
      !0
    );
  } catch (e) {
    return !1;
  }
}
chrome.runtime.onMessage.addListener((e, r, t) => {
  if ("SAVE_FIELD" === e.action)
    return (
      handleSaveField(e.payload).then((e) => {
        t({ success: e });
      }),
      !0
    );
});
