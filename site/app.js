(() => {
  const repository = "i47m/elph-chat-releases";
  const releasePage = `https://github.com/${repository}/releases/tag/v2.0.1`;
  const status = document.getElementById("download-status");

  function wirePreview() {
    const tabs = document.querySelectorAll("[data-preview]");
    const panes = document.querySelectorAll("[data-pane]");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-preview");
        tabs.forEach((item) => {
          const active = item === tab;
          item.classList.toggle("active", active);
          item.setAttribute("aria-selected", active ? "true" : "false");
        });
        panes.forEach((pane) => {
          pane.hidden = pane.getAttribute("data-pane") !== key;
        });
      });
    });
  }

  function pickAsset(assets, patterns) {
    for (const pattern of patterns) {
      const found = assets.find((asset) => pattern.test(asset.name));
      if (found) return found;
    }
    return null;
  }

  function wire(key, asset) {
    const link = document.querySelector(`[data-download="${key}"]`);
    const label = document.querySelector(`[data-file="${key}"]`);
    if (!link || !asset) return;
    link.href = asset.browser_download_url;
    if (label) label.textContent = asset.name;
  }

  async function loadLatest() {
    try {
      const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!response.ok) throw new Error("release lookup failed");
      const release = await response.json();
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const windows = pickAsset(assets, [/x64-setup\.exe$/i, /windows.*\.exe$/i]);
      const linuxInstaller = pickAsset(assets, [/^ElphChat-Install-linux\.run$/i]);
      const appImage = pickAsset(assets, [/amd64\.AppImage$/i]);
      const android = pickAsset(assets, [/android-arm64\.apk$/i, /\.apk$/i]);
      document.querySelectorAll("[data-download]").forEach((link) => {
        link.href = release.html_url || releasePage;
      });
      if (windows) wire("win", windows);
      if (linuxInstaller) wire("linux", linuxInstaller);
      if (appImage) wire("appimage", appImage);
      if (android) wire("android", android);
    } catch (_error) {
      if (status) status.textContent = "Automatic file links are unavailable now. The buttons open the latest release page instead.";
    }
  }

  wirePreview();
  loadLatest();
})();
