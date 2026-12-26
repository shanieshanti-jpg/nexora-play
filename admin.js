(() => {
  const cfg = window.NEXORA_CONFIG || {};
  const ready = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const client = ready ? window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY) : null;
  const $ = id => document.getElementById(id);
  const loginPanel=$("loginPanel"), dashboard=$("dashboard"), loginNotice=$("loginNotice"), formNotice=$("formNotice");
  let games=[];

  function note(el,msg,isError=false){el.textContent=msg;el.style.color=isError?"#ff9eae":"#b9a9ff";}
  function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function showDashboard(){loginPanel.classList.add("hidden");dashboard.classList.remove("hidden");loadGames();}
  function showLogin(){dashboard.classList.add("hidden");loginPanel.classList.remove("hidden");}

  async function checkSession(){
    if(!ready){note(loginNotice,"Add your Supabase project URL and anon key in assets/config.js, then configure the database using supabase-schema.sql.",true);return;}
    const {data:{session}}=await client.auth.getSession();
    if(session)showDashboard();
  }
  async function loadGames(){
    const {data,error}=await client.from("games").select("*").order("created_at",{ascending:false});
    if(error){note(formNotice,error.message,true);return;}
    games=data||[];renderList();
    $("totalGames").textContent=games.length;
    $("publishedGames").textContent=games.filter(g=>g.published).length;
    $("totalDownloads").textContent=games.reduce((n,g)=>n+(g.downloads||0),0);
  }
  function renderList(){
    const host=$("adminGameList");
    if(!games.length){host.innerHTML='<div class="empty-admin">No games yet. Add your first game using the publishing studio.</div>';return;}
    host.innerHTML=games.map(g=>`<div class="admin-game-row"><div class="admin-thumb">${g.cover_url?`<img src="${escapeHtml(g.cover_url)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:7px">`:"✦"}</div><div class="admin-game-name"><b>${escapeHtml(g.title)}</b><small>${escapeHtml(g.category)} · ${g.published?"Published":"Draft"}</small></div><div class="row-actions"><button data-edit="${g.id}">Edit</button><button class="delete" data-delete="${g.id}">Delete</button></div></div>`).join("");
    host.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editGame(b.dataset.edit)));
    host.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteGame(b.dataset.delete)));
  }
  function clearForm(){
    $("gameForm").reset();$("gameId").value="";$("gameVersion").value="1.0";$("published").checked=true;
    $("editorTitle").textContent="Add a new game";$("saveGameBtn").textContent="Save game";$("cancelEditBtn").classList.add("hidden");note(formNotice,"");
  }
  function editGame(id){
    const g=games.find(x=>x.id===id);if(!g)return;
    $("gameId").value=g.id;$("gameTitle").value=g.title;$("gameCategory").value=g.category;
    $("gameDescription").value=g.description||"";$("coverUrl").value=g.cover_url||"";
    $("downloadUrl").value=g.download_url||"";$("gameVersion").value=g.version||"1.0";
    $("fileSize").value=g.file_size||"";$("published").checked=!!g.published;
    $("editorTitle").textContent="Edit game";$("saveGameBtn").textContent="Update game";$("cancelEditBtn").classList.remove("hidden");
    $("editorCard").scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function deleteGame(id){
    const g=games.find(x=>x.id===id);if(!g||!confirm(`Delete "${g.title}"? This cannot be undone.`))return;
    const {error}=await client.from("games").delete().eq("id",id);
    if(error){note(formNotice,error.message,true);return;}
    note(formNotice,"Game deleted.");loadGames();
  }
  $("loginForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!client){note(loginNotice,"Supabase is not configured yet.",true);return;}
    note(loginNotice,"Signing in…");
    const {error}=await client.auth.signInWithPassword({email:$("email").value,password:$("password").value});
    if(error){note(loginNotice,error.message,true);return;}
    showDashboard();
  });
  $("logoutBtn").addEventListener("click",async()=>{await client.auth.signOut();showLogin();});
  $("newGameBtn").addEventListener("click",()=>{clearForm();$("editorCard").scrollIntoView({behavior:"smooth"});});
  $("cancelEditBtn").addEventListener("click",clearForm);
  $("gameForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!client)return;
    const id=$("gameId").value;
    const payload={title:$("gameTitle").value.trim(),category:$("gameCategory").value,description:$("gameDescription").value.trim(),cover_url:$("coverUrl").value.trim()||null,download_url:$("downloadUrl").value.trim()||null,version:$("gameVersion").value.trim(),file_size:$("fileSize").value.trim()||null,published:$("published").checked};
    note(formNotice,"Saving game…");
    const result=id?await client.from("games").update(payload).eq("id",id):await client.from("games").insert(payload);
    if(result.error){note(formNotice,result.error.message,true);return;}
    note(formNotice,id?"Game updated successfully.":"Game added successfully.");
    clearForm();loadGames();
  });
  checkSession();
})();
