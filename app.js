
(() => {
  const cfg = window.NEXORA_CONFIG || {};
  const hasBackend = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const client = hasBackend && window.supabase
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
    : null;

  const demoGames = [
    {id:"demo-1",title:"Neon Drift",category:"Racing",description:"Push your reflexes to the limit in a neon-lit racing challenge.",cover_url:"",icon_url:"",screenshots:[],version:"1.0",file_size:"—",download_url:"",downloads:0,created_at:"2026-01-06"},
    {id:"demo-2",title:"Mystic Blocks",category:"Puzzle",description:"A fresh puzzle experience built around clever moves and patterns.",cover_url:"",icon_url:"",screenshots:[],version:"1.0",file_size:"—",download_url:"",downloads:0,created_at:"2026-01-05"},
    {id:"demo-3",title:"Turbo Arena",category:"Arcade",description:"Fast rounds, bold challenges and arcade energy.",cover_url:"",icon_url:"",screenshots:[],version:"1.0",file_size:"—",download_url:"",downloads:0,created_at:"2026-01-04"},
    {id:"demo-4",title:"Goal Masters",category:"Sports",description:"Show your skill and take on the next sporting challenge.",cover_url:"",icon_url:"",screenshots:[],version:"1.0",file_size:"—",download_url:"",downloads:0,created_at:"2026-01-03"}
  ];

  let allGames = [];
  let activeCategory = "All";

  const grid = document.getElementById("gameGrid");
  const search = document.getElementById("searchInput");
  const sort = document.getElementById("sortSelect");
  const empty = document.getElementById("emptyState");
  const dialog = document.getElementById("gameDialog");
  const dialogContent = document.getElementById("dialogContent");

  const safe = v => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));

  const iconFor = c => ({
    Arcade:"⚡",Puzzle:"◇",Racing:"⌁",Sports:"◎",
    Adventure:"✧",Strategy:"▦"
  }[c] || "✦");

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

  async function loadGames() {
    if (client) {
      const {data,error} = await client
        .from("games")
        .select("*")
        .eq("published",true)
        .order("created_at",{ascending:false});

      if (!error) {
        allGames = data || [];
        render();
        return;
      }

      console.warn("NEXORA database unavailable:",error.message);
    }

    allGames = demoGames;
    render();
  }

  function render() {
    const q = search.value.trim().toLowerCase();

    let list = allGames.filter(g => {
      const cat = activeCategory === "All" || g.category === activeCategory;
      const match = [g.title,g.category,g.description]
        .join(" ").toLowerCase().includes(q);

      return cat && match;
    });

    if (sort.value === "az") {
      list.sort((a,b) => a.title.localeCompare(b.title));
    }

    if (sort.value === "popular") {
      list.sort((a,b) => (b.downloads||0)-(a.downloads||0));
    }

    if (sort.value === "newest") {
      list.sort((a,b) => new Date(b.created_at||0)-new Date(a.created_at||0));
    }

    document.getElementById("statGames").textContent = allGames.length;
    grid.innerHTML = "";

    list.forEach(g => {
      const card = document.createElement("article");
      card.className = "game-card";
      card.tabIndex = 0;

      const cover = g.cover_url
        ? `<img src="${safe(g.cover_url)}" alt="${safe(g.title)} cover" loading="lazy"><div class="cover-shade"></div>`
        : `<span class="cover-placeholder">${iconFor(g.category)}</span>`;

      const icon = g.icon_url
        ? `<img class="game-icon" src="${safe(g.icon_url)}" alt="${safe(g.title)} icon" loading="lazy">`
        : "";

      card.innerHTML = `
        <div class="game-cover">${cover}</div>
        <div class="game-body">
          <div class="game-meta">
            <span>${safe(g.category)}</span>
            <span>✦ ${safe(g.version || "1.0")}</span>
          </div>
          <div class="game-title-row">
            ${icon}
            <h3>${safe(g.title)}</h3>
          </div>
          <p>${safe(g.description || "Discover this game in the NEXORA collection.")}</p>
          <div class="game-foot">
            <span>${safe(g.file_size || "Mobile game")}</span>
            <span class="game-open">VIEW DETAILS ↗</span>
          </div>
        </div>
      `;

      card.addEventListener("click",() => openGame(g));

      card.addEventListener("keydown",e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openGame(g);
        }
      });

      grid.appendChild(card);
    });

    empty.classList.toggle("hidden",list.length > 0);
    grid.style.display = list.length ? "grid" : "none";
  }

  function openGame(g) {
    const screenshots = getScreenshots(g.screenshots);
    const hasDownload = Boolean(g.download_url);

    const cover = g.cover_url
      ? `<img class="dialog-cover" src="${safe(g.cover_url)}" alt="${safe(g.title)}">`
      : "";

    const icon = g.icon_url
      ? `<img class="dialog-game-icon" src="${safe(g.icon_url)}" alt="${safe(g.title)} icon">`
      : "";

    const gallery = screenshots.length
      ? `
        <section class="dialog-gallery">
          <h3>GAMEPLAY GALLERY</h3>
          <div class="dialog-screenshot-grid">
            ${screenshots.map((url,index) => `
              <img src="${safe(url)}"
                   alt="${safe(g.title)} gameplay screenshot ${index+1}"
                   loading="lazy">
            `).join("")}
          </div>
        </section>
      `
      : "";

    dialogContent.innerHTML = `
      ${cover}
      <div class="dialog-info">
        <div class="dialog-game-heading">
          ${icon}
          <div>
            <div class="eyebrow">${safe(g.category)} · VERSION ${safe(g.version||"1.0")}</div>
            <h2>${safe(g.title)}</h2>
          </div>
        </div>

        <p>${safe(g.description||"Discover this game in the NEXORA collection.")}</p>
        <p>File size: ${safe(g.file_size||"Not specified")}</p>

        ${gallery}

        <a class="btn btn-primary dialog-download"
           ${hasDownload
             ? `href="${safe(g.download_url)}" target="_blank" rel="noopener noreferrer"`
             : 'aria-disabled="true"'}>
          ${hasDownload ? "Download game ↗" : "Download coming soon"}
        </a>

        <div class="dialog-note">
          Only download games from sources you trust. Android may display its standard warning for apps installed outside Google Play.
        </div>
      </div>
    `;

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  document.getElementById("dialogClose")
    .addEventListener("click",() => dialog.close());

  dialog.addEventListener("click",e => {
    if (e.target === dialog) dialog.close();
  });

  search.addEventListener("input",render);
  sort.addEventListener("change",render);

  document.querySelectorAll("[data-filter], [data-category]")
    .forEach(btn => btn.addEventListener("click",() => {
      activeCategory = btn.dataset.filter || btn.dataset.category;

      document.querySelectorAll(".filter-chip").forEach(b => {
        b.classList.toggle("selected",b.dataset.filter === activeCategory);
      });

      document.querySelectorAll(".category-tile").forEach(b => {
        b.classList.toggle("selected",b.dataset.category === activeCategory);
      });

      document.getElementById("library")
        .scrollIntoView({behavior:"smooth"});

      render();
    }));

  document.getElementById("mobileMenu")
    .addEventListener("click",() => {
      document.querySelector(".main-nav").classList.toggle("open");
    });

  document.getElementById("year").textContent = new Date().getFullYear();

  loadGames();
})();
