const BASE = "noxcoredev.online";
const LABEL = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/;
const RESERVED = new Set(["www", "mail", "api", "admin", "ns1", "ns2", "smtp", "imap", "pop", "panel", "node", "root", "ftp", "mx", "dns"]);
const TYPES = new Set(["A", "AAAA", "CNAME", "TXT"]);
const MAX_PER_USER = 3;
const MAX_RECORDS = 10;
const LANGS = ["fr", "en", "es"];
const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const HOST = /^(?=.{1,253}$)([a-z0-9-]+\.)+[a-z]{2,63}\.?$/i;

const STR = {
  fr: {
    welcome: "Crée ton sous-domaine gratuit sur noxcoredev.online et gère tes enregistrements DNS.",
    login: "Se connecter avec Google",
    logout: "Se déconnecter",
    newSub: "Nouveau sous-domaine",
    nameLabel: "Nom du sous-domaine",
    create: "Créer",
    mine: "Mes sous-domaines",
    none: "Aucun sous-domaine pour l'instant.",
    type: "Type",
    value: "Valeur",
    add: "Ajouter",
    remove: "Supprimer",
    deleteSub: "Supprimer ce sous-domaine",
    notUsed: "n'est pas encore utilisé.",
    notConfigured: "est réservé mais n'a pas encore d'enregistrement DNS.",
    invalidName: "Nom invalide : lettres, chiffres et tirets, 2 à 32 caractères.",
    reserved: "Ce nom est réservé.",
    taken: "Ce nom est déjà pris.",
    limit: "Limite atteinte : 3 sous-domaines par compte.",
    recordLimit: "Limite atteinte : 10 enregistrements par sous-domaine.",
    badType: "Type non autorisé.",
    badValue: "Valeur invalide pour ce type.",
    notOwner: "Ce sous-domaine ne t'appartient pas.",
    loginFailed: "Connexion échouée, réessaie.",
    back: "Retour",
    footer: "Sous-domaines gratuits, sans frais.",
    heroTitle: "Ton sous-domaine gratuit",
    heroText: "Réserve un nom sur noxcoredev.online et pointe-le vers ton serveur ou ton hébergeur.",
    f1: "Gratuit", f1t: "Aucun frais, pour toujours.",
    f2: "Ton serveur", f2t: "Enregistrements A, AAAA, CNAME et TXT gérés depuis ce panneau.",
    f3: "Sécurisé", f3t: "Trafic direct vers ta cible, sans intermédiaire.",
  },
  en: {
    welcome: "Create your free subdomain on noxcoredev.online and manage its DNS records.",
    login: "Sign in with Google",
    logout: "Sign out",
    newSub: "New subdomain",
    nameLabel: "Subdomain name",
    create: "Create",
    mine: "My subdomains",
    none: "No subdomain yet.",
    type: "Type",
    value: "Value",
    add: "Add",
    remove: "Remove",
    deleteSub: "Delete this subdomain",
    notUsed: "is not in use yet.",
    notConfigured: "is reserved but has no DNS record yet.",
    invalidName: "Invalid name: letters, digits and dashes, 2 to 32 characters.",
    reserved: "This name is reserved.",
    taken: "This name is already taken.",
    limit: "Limit reached: 3 subdomains per account.",
    recordLimit: "Limit reached: 10 records per subdomain.",
    badType: "Record type not allowed.",
    badValue: "Invalid value for this record type.",
    notOwner: "This subdomain does not belong to you.",
    loginFailed: "Sign-in failed, please try again.",
    back: "Back",
    footer: "Free subdomains, no cost.",
    heroTitle: "Your free subdomain",
    heroText: "Reserve a name on noxcoredev.online and point it to your server or host.",
    f1: "Free", f1t: "No cost, ever.",
    f2: "Your server", f2t: "A, AAAA, CNAME and TXT records managed from this panel.",
    f3: "Secure", f3t: "Direct traffic to your target, no middleman.",
  },
  es: {
    welcome: "Crea tu subdominio gratuito en noxcoredev.online y gestiona sus registros DNS.",
    login: "Iniciar sesión con Google",
    logout: "Cerrar sesión",
    newSub: "Nuevo subdominio",
    nameLabel: "Nombre del subdominio",
    create: "Crear",
    mine: "Mis subdominios",
    none: "Todavía no tienes subdominios.",
    type: "Tipo",
    value: "Valor",
    add: "Añadir",
    remove: "Eliminar",
    deleteSub: "Eliminar este subdominio",
    notUsed: "todavía no está en uso.",
    notConfigured: "está reservado pero aún no tiene registro DNS.",
    invalidName: "Nombre no válido: letras, dígitos y guiones, de 2 a 32 caracteres.",
    reserved: "Este nombre está reservado.",
    taken: "Este nombre ya está ocupado.",
    limit: "Límite alcanzado: 3 subdominios por cuenta.",
    recordLimit: "Límite alcanzado: 10 registros por subdominio.",
    badType: "Tipo de registro no permitido.",
    badValue: "Valor no válido para este tipo.",
    notOwner: "Este subdominio no te pertenece.",
    loginFailed: "Error al iniciar sesión, inténtalo de nuevo.",
    back: "Volver",
    footer: "Subdominios gratuitos, sin coste.",
    heroTitle: "Tu subdominio gratuito",
    heroText: "Reserva un nombre en noxcoredev.online y apúntalo a tu servidor o hosting.",
    f1: "Gratis", f1t: "Sin coste, para siempre.",
    f2: "Tu servidor", f2t: "Registros A, AAAA, CNAME y TXT gestionados desde este panel.",
    f3: "Seguro", f3t: "Tráfico directo a tu destino, sin intermediarios.",
  },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    if (host !== BASE && !host.endsWith("." + BASE)) {
      return new Response("Not found", { status: 404 });
    }
    const label = host === BASE ? "" : host.slice(0, -(BASE.length + 1));
    const lang = pickLang(request, url);

    try {
      let res = label === "" || label === "www"
        ? await panel(request, env, url, lang)
        : await subPage(label, env, lang);

      if (url.searchParams.has("lang")) {
        res = new Response(res.body, res);
        res.headers.append("set-cookie", `lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
      }
      return res;
    } catch (e) {
      return errorPage(lang, esc(e.message || "Error"), 500);
    }
  },
};

/* ---------- Panneau (domaine racine) ---------- */

async function panel(request, env, url, lang) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method;

  if (method === "GET" && path === "/auth/google") return googleStart(url, env);
  if (method === "GET" && path === "/auth/google/callback") return googleCallback(request, url, env);

  const user = await currentUser(request, env);

  if (method === "GET" && path === "/") return dashboard(user, env, lang);
  if (method !== "POST") return new Response("Not found", { status: 404 });
  if (request.headers.get("origin") !== url.origin) return new Response("Forbidden", { status: 403 });
  if (path === "/logout") return logout(request, env);
  if (!user) return redirect("/");

  const form = await request.formData();
  const p = path.split("/").filter(Boolean);
  if (p[0] !== "subdomains") return new Response("Not found", { status: 404 });
  if (p.length === 1) return createSub(user, form, env, lang);

  const label = p[1];
  if (p.length === 3 && p[2] === "delete") return deleteSub(user, label, env, lang);
  if (p.length === 3 && p[2] === "records") return addRecord(user, label, form, env, lang);
  if (p.length === 5 && p[2] === "records" && p[4] === "delete") return delRecord(user, label, p[3], env, lang);
  return new Response("Not found", { status: 404 });
}

async function dashboard(user, env, lang) {
  const t = STR[lang];
  if (!user) {
    return page(lang, `
    <section class="hero">
      <h1>${t.heroTitle}</h1>
      <p>${t.heroText}</p>
      <a class="btn" href="/auth/google">${t.login}</a>
    </section>
    ${features(t)}`);
  }

  let cards = "";
  for (const label of user.labels) {
    const sub = await env.SUBS.get("sub:" + label, "json");
    if (!sub) continue;
    const rows = sub.records.map((r) => `
      <tr><td>${esc(r.type)}</td><td>${esc(r.value)}</td>
      <td><form method="POST" action="/subdomains/${esc(label)}/records/${esc(r.id)}/delete">
        <button class="danger">${t.remove}</button></form></td></tr>`).join("");
    cards += `
    <section class="card">
      <h2>${esc(label)}.${BASE}</h2>
      <table>
        <tr><th>${t.type}</th><th>${t.value}</th><th></th></tr>
        ${rows}
      </table>
      <form method="POST" action="/subdomains/${esc(label)}/records">
        <select name="type">${[...TYPES].map((x) => `<option>${x}</option>`).join("")}</select>
        <input name="value" required placeholder="${t.value}">
        <button>${t.add}</button>
      </form>
      <form method="POST" action="/subdomains/${esc(label)}/delete">
        <button class="danger">${t.deleteSub}</button>
      </form>
    </section>`;
  }

  return page(lang, `
    <div class="card">
      <p>${esc(user.name || user.email)}</p>
      <form method="POST" action="/logout"><button class="danger">${t.logout}</button></form>
    </div>
    <section class="hero">
      <h1>${t.heroTitle}</h1>
      <p>${t.heroText}</p>
      <form method="POST" action="/subdomains" class="search">
        <input name="name" required pattern="[a-z0-9][a-z0-9-]{0,30}[a-z0-9]" placeholder="${t.nameLabel}">
        <span>.${BASE}</span>
        <button>${t.create}</button>
      </form>
    </section>
    ${features(t)}
    <h2>${t.mine}</h2>
    ${cards || `<p>${t.none}</p>`}`);
}

async function createSub(user, form, env, lang) {
  const t = STR[lang];
  const label = String(form.get("name") ?? "").trim().toLowerCase();
  if (!LABEL.test(label)) return errorPage(lang, t.invalidName, 400);
  if (RESERVED.has(label)) return errorPage(lang, t.reserved, 400);
  if (user.labels.length >= MAX_PER_USER) return errorPage(lang, t.limit, 403);
  if (await env.SUBS.get("sub:" + label)) return errorPage(lang, t.taken, 409);

  await env.SUBS.put("sub:" + label, JSON.stringify({ owner: user.sub, records: [] }));
  user.labels.push(label);
  await env.SUBS.put("user:" + user.sub, JSON.stringify(user));
  return redirect("/");
}

async function deleteSub(user, label, env, lang) {
  const t = STR[lang];
  const sub = await env.SUBS.get("sub:" + label, "json");
  if (!sub || sub.owner !== user.sub) return errorPage(lang, t.notOwner, 403);

  for (const r of sub.records) {
    await cf(env, "DELETE", `/dns_records/${r.id}`).catch(() => {}); // déjà supprimé : on ignore
  }
  await env.SUBS.delete("sub:" + label);
  user.labels = user.labels.filter((l) => l !== label);
  await env.SUBS.put("user:" + user.sub, JSON.stringify(user));
  return redirect("/");
}

async function addRecord(user, label, form, env, lang) {
  const t = STR[lang];
  const sub = await env.SUBS.get("sub:" + label, "json");
  if (!sub || sub.owner !== user.sub) return errorPage(lang, t.notOwner, 403);

  const type = String(form.get("type") ?? "").toUpperCase();
  const value = String(form.get("value") ?? "").trim();
  if (!TYPES.has(type)) return errorPage(lang, t.badType, 400);
  if (!validValue(type, value)) return errorPage(lang, t.badValue, 400);
  if (sub.records.length >= MAX_RECORDS) return errorPage(lang, t.recordLimit, 403);

  const created = await cf(env, "POST", "/dns_records", {
    type,
    name: `${label}.${BASE}`,
    content: value,
    ttl: 1,
    proxied: false, // trafic direct vers le serveur de l'utilisateur
  });
  sub.records.push({ id: created.result.id, type, value });
  await env.SUBS.put("sub:" + label, JSON.stringify(sub));
  return redirect("/");
}

async function delRecord(user, label, rid, env, lang) {
  const t = STR[lang];
  const sub = await env.SUBS.get("sub:" + label, "json");
  if (!sub || sub.owner !== user.sub) return errorPage(lang, t.notOwner, 403);
  if (!sub.records.some((r) => r.id === rid)) return errorPage(lang, t.notOwner, 404);

  await cf(env, "DELETE", `/dns_records/${rid}`).catch(() => {});
  sub.records = sub.records.filter((r) => r.id !== rid);
  await env.SUBS.put("sub:" + label, JSON.stringify(sub));
  return redirect("/");
}

/* ---------- Sous-domaine sans enregistrement DNS ---------- */

async function subPage(label, env, lang) {
  const t = STR[lang];
  const sub = await env.SUBS.get("sub:" + label, "json");
  const text = sub ? t.notConfigured : t.notUsed;
  return page(lang, `<div class="card"><h1>${esc(label)}.${BASE}</h1><p>${text}</p></div>`, 404);
}

/* ---------- Google OAuth ---------- */

function googleStart(url, env) {
  const state = randomHex(16);
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: `${url.origin}/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return new Response(null, {
    status: 302,
    headers: {
      location: `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
      "set-cookie": `oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}

async function googleCallback(request, url, env) {
  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  if (!code || !state || state !== getCookie(request, "oauth_state")) {
    return new Response("Login failed", { status: 400 });
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${url.origin}/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  const tok = await tokenRes.json();
  if (!tok.access_token) return new Response("Login failed", { status: 400 });

  const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { authorization: `Bearer ${tok.access_token}` },
  });
  const info = await infoRes.json();
  if (!info.sub) return new Response("Login failed", { status: 400 });

  const key = "user:" + info.sub;
  const user = (await env.SUBS.get(key, "json")) ?? { sub: info.sub, email: info.email, name: info.name, labels: [] };
  await env.SUBS.put(key, JSON.stringify(user));

  const sid = randomHex(32);
  await env.SUBS.put("session:" + sid, info.sub, { expirationTtl: 60 * 60 * 24 * 30 });

  const headers = new Headers({ location: "/" });
  headers.append("set-cookie", `sid=${sid}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`);
  headers.append("set-cookie", "oauth_state=; Path=/; Max-Age=0");
  return new Response(null, { status: 302, headers });
}

async function logout(request, env) {
  const sid = getCookie(request, "sid");
  if (sid) await env.SUBS.delete("session:" + sid);
  const headers = new Headers({ location: "/" });
  headers.append("set-cookie", "sid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
  return new Response(null, { status: 302, headers });
}

async function currentUser(request, env) {
  const sid = getCookie(request, "sid");
  if (!sid) return null;
  const sub = await env.SUBS.get("session:" + sid);
  if (!sub) return null;
  return env.SUBS.get("user:" + sub, "json");
}

/* ---------- Cloudflare DNS API ---------- */

async function cf(env, method, path, body) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${env.CF_ZONE_ID}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${env.CF_API_TOKEN}`,
      "content-type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!json.success) {
    throw new Error((json.errors || []).map((e) => e.message).join(", ") || "Cloudflare error");
  }
  return json;
}

/* ---------- Outils ---------- */

function validValue(type, v) {
  if (!v || v.length > 255) return false;
  if (type === "A") return IPV4.test(v);
  if (type === "AAAA") return v.includes(":") && /^[0-9a-f:]+$/i.test(v);
  if (type === "CNAME") return HOST.test(v);
  return true; // TXT
}

function pickLang(request, url) {
  const q = url.searchParams.get("lang");
  if (q && LANGS.includes(q)) return q;
  const c = getCookie(request, "lang");
  if (c && LANGS.includes(c)) return c;
  const a = (request.headers.get("accept-language") || "").slice(0, 2).toLowerCase();
  return LANGS.includes(a) ? a : "fr";
}

function getCookie(request, name) {
  const m = new RegExp("(?:^|;\\s*)" + name + "=([^;]+)").exec(request.headers.get("cookie") || "");
  return m ? m[1] : null;
}

function randomHex(bytes) {
  return [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function features(t) {
  return `<div class="features">
    <div><strong>${t.f1}</strong>${t.f1t}</div>
    <div><strong>${t.f2}</strong>${t.f2t}</div>
    <div><strong>${t.f3}</strong>${t.f3t}</div>
  </div>`;
}

function redirect(location) {
  return new Response(null, { status: 303, headers: { location } });
}

function errorPage(lang, msg, status) {
  return page(lang, `<div class="card"><p class="err">${msg}</p><a class="btn" href="/">${STR[lang].back}</a></div>`, status);
}

function page(lang, body, status = 200) {
  const t = STR[lang];
  const nav = LANGS.map((l) => `<a href="/?lang=${l}" class="${l === lang ? "on" : ""}">${l.toUpperCase()}</a>`).join(" ");
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>noxcoredev.online</title>
<style>
  body{font-family:system-ui,sans-serif;margin:0;background:#fff;color:#0b2e6b}
  header{background:#1e5fd8;color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
  header a{color:#fff;text-decoration:none;margin-left:8px;opacity:.7}
  header a.on{opacity:1;font-weight:bold}
  main{max-width:720px;margin:24px auto;padding:0 16px}
  .card{border:2px solid #1e5fd8;border-radius:12px;padding:16px;margin:12px 0}
  button,.btn{background:#1e5fd8;color:#fff;border:0;border-radius:8px;padding:10px 16px;cursor:pointer;text-decoration:none;display:inline-block;font-size:15px}
  button.danger{background:#fff;color:#c0392b;border:2px solid #c0392b}
  input,select{padding:8px;border:1px solid #1e5fd8;border-radius:6px;margin:4px 4px 4px 0}
  table{width:100%;border-collapse:collapse;margin:8px 0}
  th,td{text-align:left;padding:6px;border-bottom:1px solid #d6e4fb;word-break:break-all}
  .err{color:#c0392b}
  footer{text-align:center;color:#1e5fd8;padding:24px;font-size:13px}
  .hero{background:#1e5fd8;color:#fff;border-radius:14px;padding:28px 20px;margin:12px 0}
  .hero h1{margin:0 0 8px;font-size:26px}
  .hero p{margin:0 0 16px;opacity:.9}
  .hero .btn{background:#fff;color:#1e5fd8}
  .search{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
  .search input{flex:1 1 180px;min-width:0;padding:12px;border-radius:8px;border:0}
  .search span{font-weight:bold}
  .search button{background:#fff;color:#1e5fd8}
  .features{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:12px 0}
  .features div{border:2px solid #1e5fd8;border-radius:12px;padding:14px}
  .features strong{display:block;margin-bottom:4px}
</style>
</head>
<body>
<header><strong>noxcoredev.online</strong><nav>${nav}</nav></header>
<main>${body}</main>
<footer>${t.footer}</footer>
</body>
</html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}
