
(() => {
  const cfg = window.NEXORA_CONFIG || {};
  const ready = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const client = ready ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const BUCKET = "game-media";

  const $ = id => document.getElementById(id);
  const loginPanel = $("loginPanel");
  const dashboard = $("dashboard");
  const loginNotice = $("loginNotice");
  const formNotice = $("formNotice");

  let games = [];
  let editingGame = null;

  function note(el, msg, isError = false) {
    el.textContent = msg;
    el.style.color = isError ? "#ff9eae" : "#b9a9ff";
  }

  function escapeHtml(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function showDashboard() {
    loginPanel.classList.add("hidden");
    dashboard.classList.remove("hidden");
    loadGames();
  }

  function showLogin() {
    dashboard.classList.add("hidden");
    loginPanel.classList.remove("hidden");
  }

  function getScreenshots(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
      } catch {
        return [];
      }
    }
    return [];
  }

  function previewImage(container, url, alt = "Image preview") {
    container.innerHTML = "";
    if (!url) return;

    const img = document.createElement("img");
    img.src = url;
    img.alt = alt;
    container.appendChild(img);
  }

  function previewScreenshots(urls) {
    const host = $("screenshotPreview");
    host.innerHTML = "";

    urls.forEach((url, index) => {
      const img = document.createElement("img");
      img.src = url;
      img.alt = `Gameplay screenshot ${index + 1}`;
      img.loading = "lazy";
      host.appendChild(img);
    });
  }

  function showSelectedImage(input, container) {
    const file = input.files && input.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    previewImage(container, url, file.name);
  }

  $("iconFile").addEventListener("change", () => {
    showSelectedImage($("iconFile"), $("iconPreview"));
  });

  $("coverFile").addEventListener("change", () => {
    showSelectedImage($("coverFile"), $("coverPreview"));
  });

  $("screenshotFiles").addEventListener("change", () => {
    const files = Array.from($("screenshotFiles").files || []);
    const host = $("screenshotPreview");
    host.innerHTML = "";

    files.forEach(file => {
      const img = document.createElement("img");
      img.src = URL.createObjectURL(file);
      img.alt = file.name;
      host.appendChild(img);
    });
  });

  async function checkSession() {
    if (!ready) {
      note(loginNotice, "Add your Supabase project URL and anon key in assets/config.js before signing in.", true);
      return;
    }

    const { data: { session }, error } = await client.auth.getSession();

    if (error) {
      note(loginNotice, error.message, true);
      return;
    }

    if (session) showDashboard();
  }

  async function loadGames() {
    const { data, error } = await client
      .from("games")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      note(formNotice, error.message, true);
      return;
    }

    games = data || [];
    renderList();

    $("totalGames").textContent = games.length;
    $("publishedGames").textContent = games.filter(g => g.published).length;
    $("totalDownloads").textContent = games.reduce((n, g) => n + (g.downloads || 0), 0);
  }

  function renderList() {
    const host = $("adminGameList");

    if (!games.length) {
      host.innerHTML = '<div class="empty-admin">No games yet. Add your first game using the publishing studio.</div>';
      return;
    }

    host.innerHTML = games.map(g => {
      const thumbnail = g.icon_url || g.cover_url;

      return `
        <div class="admin-game-row">
          <div class="admin-thumb">
            ${thumbnail
              ? `<img src="${escapeHtml(thumbnail)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:7px">`
              : "✦"}
          </div>
          <div class="admin-game-name">
            <b>${escapeHtml(g.title)}</b>
            <small>${escapeHtml(g.category)} · ${g.published ? "Published" : "Draft"}</small>
          </div>
          <div class="row-actions">
            <button data-edit="${escapeHtml(g.id)}">Edit</button>
            <button class="delete" data-delete="${escapeHtml(g.id)}">Delete</button>
          </div>
        </div>
      `;
    }).join("");

    host.querySelectorAll("[data-edit]").forEach(button => {
      button.addEventListener("click", () => editGame(button.dataset.edit));
    });

    host.querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", () => deleteGame(button.dataset.delete));
    });
  }

  function clearForm() {
    $("gameForm").reset();
    $("gameId").value = "";
    $("gameVersion").value = "1.0";
    $("published").checked = true;

    $("iconPreview").innerHTML = "";
    $("coverPreview").innerHTML = "";
    $("screenshotPreview").innerHTML = "";

    $("iconFile").value = "";
    $("coverFile").value = "";
    $("screenshotFiles").value = "";

    editingGame = null;

    $("editorTitle").textContent = "Add a new game";
    $("saveGameBtn").textContent = "Save game";
    $("cancelEditBtn").classList.add("hidden");

    note(formNotice, "");
  }

  function editGame(id) {
    const g = games.find(x => x.id === id);
    if (!g) return;

    editingGame = g;

    $("gameId").value = g.id;
    $("gameTitle").value = g.title || "";
    $("gameCategory").value = g.category || "Arcade";
    $("gameDescription").value = g.description || "";
    $("downloadUrl").value = g.download_url || "";
    $("gameVersion").value = g.version || "1.0";
    $("fileSize").value = g.file_size || "";
    $("published").checked = !!g.published;

    $("iconFile").value = "";
    $("coverFile").value = "";
    $("screenshotFiles").value = "";

    previewImage($("iconPreview"), g.icon_url, "Current game icon");
    previewImage($("coverPreview"), g.cover_url, "Current cover image");
    previewScreenshots(getScreenshots(g.screenshots));

    $("editorTitle").textContent = "Edit game";
    $("saveGameBtn").textContent = "Update game";
    $("cancelEditBtn").classList.remove("hidden");

    $("editorCard").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function uploadImage(file, gameId, label) {
    if (!file) return null;

    if (!file.type.startsWith("image/")) {
      throw new Error(`${file.name} is not a valid image.`);
    }

    const extension = (file.name.split(".").pop() || "jpg")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "jpg";

    const safeName = `${label}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${extension}`;
    const path = `games/${gameId}/${safeName}`;

    const { error } = await client.storage
      .from(BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false
      });

    if (error) throw new Error(`Could not upload ${file.name}: ${error.message}`);

    const { data } = client.storage.from(BUCKET).getPublicUrl(path);

    if (!data || !data.publicUrl) {
      throw new Error(`Could not get the public URL for ${file.name}.`);
    }

    return data.publicUrl;
  }

  async function uploadScreenshots(files, gameId, existingUrls) {
    const uploaded = [];

    for (let i = 0; i < files.length; i++) {
      note(formNotice, `Uploading screenshot ${i + 1} of ${files.length}…`);
      const url = await uploadImage(files[i], gameId, "screenshot");
      uploaded.push(url);
    }

    return [...existingUrls, ...uploaded];
  }

  async function deleteGame(id) {
    const g = games.find(x => x.id === id);

    if (!g || !confirm(`Delete "${g.title}"? This cannot be undone.`)) return;

    const { error } = await client.from("games").delete().eq("id", id);

    if (error) {
      note(formNotice, error.message, true);
      return;
    }

    note(formNotice, "Game deleted.");
    await loadGames();
  }

  $("loginForm").addEventListener("submit", async e => {
    e.preventDefault();

    if (!client) {
      note(loginNotice, "Supabase is not configured yet.", true);
      return;
    }

    note(loginNotice, "Signing in…");

    const { error } = await client.auth.signInWithPassword({
      email: $("email").value,
      password: $("password").value
    });

    if (error) {
      note(loginNotice, error.message, true);
      return;
    }

    showDashboard();
  });

  $("logoutBtn").addEventListener("click", async () => {
    await client.auth.signOut();
    showLogin();
  });

  $("newGameBtn").addEventListener("click", () => {
    clearForm();
    $("editorCard").scrollIntoView({ behavior: "smooth" });
  });

  $("cancelEditBtn").addEventListener("click", clearForm);

  $("gameForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (!client) return;

    const id = $("gameId").value;
    const iconFile = $("iconFile").files[0] || null;
    const coverFile = $("coverFile").files[0] || null;
    const screenshotFiles = Array.from($("screenshotFiles").files || []);

    const payload = {
      title: $("gameTitle").value.trim(),
      category: $("gameCategory").value,
      description: $("gameDescription").value.trim(),
      download_url: $("downloadUrl").value.trim() || null,
      version: $("gameVersion").value.trim(),
      file_size: $("fileSize").value.trim() || null,
      published: $("published").checked
    };

    const saveButton = $("saveGameBtn");
    saveButton.disabled = true;

    try {
      let gameId = id;

      if (!gameId) {
        note(formNotice, "Creating game record…");

        const { data, error } = await client
          .from("games")
          .insert({ ...payload, published: false })
          .select("id")
          .single();

        if (error) throw error;
        gameId = data.id;
      }

      const oldGame = editingGame || {};
      let iconUrl = oldGame.icon_url || null;
      let coverUrl = oldGame.cover_url || null;
      let screenshotUrls = getScreenshots(oldGame.screenshots);

      if (iconFile) {
        note(formNotice, "Uploading game icon…");
        iconUrl = await uploadImage(iconFile, gameId, "icon");
      }

      if (coverFile) {
        note(formNotice, "Uploading cover artwork…");
        coverUrl = await uploadImage(coverFile, gameId, "cover");
      }

      if (screenshotFiles.length) {
        note(formNotice, "Uploading gameplay screenshots…");
        screenshotUrls = await uploadScreenshots(screenshotFiles, gameId, screenshotUrls);
      }

      const finalPayload = {
        ...payload,
        icon_url: iconUrl,
        cover_url: coverUrl,
        screenshots: screenshotUrls
      };

      note(formNotice, "Saving game details…");

      const { error: saveError } = await client
        .from("games")
        .update(finalPayload)
        .eq("id", gameId);

      if (saveError) throw saveError;

      note(formNotice, id ? "Game updated successfully." : "Game added successfully.");

      clearForm();
      await loadGames();

    } catch (error) {
      note(formNotice, error.message || "Something went wrong while saving the game.", true);
    } finally {
      saveButton.disabled = false;
    }
  });

  checkSession();
})();
