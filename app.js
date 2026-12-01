(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const input = $("url");
  const analyze = $("analyze");
  const result = $("result");
  const notice = $("notice");

  // Set to your own compatible API origin when a backend is deployed.
  // Never place private API keys in this public GitHub Pages frontend.
  const API_BASE_URL = "";

  const providers = [
    { name: "Reddit", hosts: ["reddit.com", "redd.it"] },
    { name: "TikTok", hosts: ["tiktok.com"] },
    { name: "Instagram", hosts: ["instagram.com"] },
    { name: "X / Twitter", hosts: ["x.com", "twitter.com"] }
  ];
  const mediaExtensions = new Set(["mp4","webm","mov","m4v","mp3","m4a","aac","wav","ogg","flac","jpg","jpeg","png","gif","webp","avif"]);

  function message(text) {
    notice.textContent = text;
    notice.classList.remove("hidden");
  }
  function clearMessage() {
    notice.textContent = "";
    notice.classList.add("hidden");
  }
  function validateUrl(value) {
    let parsed;
    try { parsed = new URL(value.trim()); }
    catch { throw new Error("Paste a complete, valid link beginning with https://"); }
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Only HTTP and HTTPS links are supported.");
    if (parsed.username || parsed.password) throw new Error("Links containing embedded credentials are not accepted.");
    return parsed;
  }
  function sourceFor(url) {
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    for (const provider of providers) {
      if (provider.hosts.some(domain => host === domain || host.endsWith("." + domain))) return provider.name;
    }
    return "Direct / other";
  }
  function showResult(title, source, text, links = []) {
    $("result-title").textContent = title;
    $("source").textContent = source.toUpperCase();
    $("message").textContent = text;
    const actions = $("actions");
    actions.replaceChildren();
    for (const item of links) {
      const link = document.createElement("a");
      link.className = "download-link";
      link.href = item.url;
      link.textContent = item.label || "Open media";
      link.rel = "noopener noreferrer";
      if (item.download) link.setAttribute("download", item.download);
      if (item.newTab) link.target = "_blank";
      actions.append(link);
    }
    result.classList.remove("hidden");
  }

  async function analyzeLink() {
    clearMessage();
    let parsed;
    try { parsed = validateUrl(input.value); }
    catch (error) { message(error.message); input.focus(); return; }

    const url = parsed.href;
    const source = sourceFor(parsed);
    analyze.disabled = true;
    analyze.querySelector("span").textContent = "Analyzing…";
    try {
      if (API_BASE_URL) {
        const response = await fetch(API_BASE_URL.replace(/\/$/, "") + "/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url })
        });
        if (!response.ok) throw new Error("The media service returned HTTP " + response.status + ".");
        const data = await response.json();
        const links = (data.downloads || []).filter(item => item.url && /^https?:\/\//i.test(item.url)).map(item => ({
          label: item.label || item.quality || "Download",
          url: item.url,
          download: item.filename || undefined,
          newTab: true
        }));
        showResult(data.title || "Media found", data.source || source, data.message || "Choose an available download.", links);
      } else if (source === "Direct / other") {
        const extension = parsed.pathname.split(".").pop().toLowerCase();
        if (mediaExtensions.has(extension)) {
          showResult("Direct media link detected", "Direct", "This URL looks like a directly hosted media file. Open it to use your browser's native save controls. Some hosts may display the media instead of downloading it.", [
            { label: "Open media ↗", url, newTab: true }
          ]);
        } else {
          showResult("Link received", "Direct", "This appears to be a webpage, not a direct media file. Website extraction needs a compatible backend.", [
            { label: "Open source page ↗", url, newTab: true }
          ]);
        }
      } else {
        showResult(source + " link detected", source, "The source is recognized, but platform extraction is not connected yet. A separate backend is required; GitHub Pages alone cannot run the media extraction engine.");
        message("Platform downloads are not live yet. We are keeping this honest rather than showing a fake download button.");
      }
    } catch (error) {
      message(error.message || "Unable to analyze this link right now.");
    } finally {
      analyze.disabled = false;
      analyze.querySelector("span").textContent = "Analyze link";
    }
  }

  analyze.addEventListener("click", analyzeLink);
  input.addEventListener("keydown", event => { if (event.key === "Enter") analyzeLink(); });
  $("paste").addEventListener("click", async () => {
    try { input.value = await navigator.clipboard.readText(); input.focus(); }
    catch { message("Clipboard permission is unavailable. Paste the link into the field instead."); }
  });
  $("theme").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("mediadrop-theme", next); } catch {}
  });
  try {
    const saved = localStorage.getItem("mediadrop-theme");
    if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
  } catch {}
})();