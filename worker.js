const BASE = "noxcoredev.online";
const LABEL = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/;
const RESERVED = new Set(["www", "mail", "api", "admin", "ns1", "ns2", "panel", "node", "smtp", "imap"]);
const MAX_SIZE = 50_000; // 50 Ko de HTML max

const html = (body, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8" } });

const SIGNUP = `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Sous-domaines gratuits</title>
<body style="font-family:sans-serif;max-width:640px;margin:40px auto;padding:0 16px">
<h1>Sous-domaine gratuit sur noxcoredev.online</h1>
<form method="POST" action="/register">
  <label>Nom du sous-domaine<br>
    <input name="name" required pattern="[a-z0-9][a-z0-9-]{1,30}[a-z0-9]" placeholder="monnom">.noxcoredev.online
  </label><br><br>
  <label>Contenu HTML de ta page<br>
    <textarea name="html" rows="12" cols="60" required>&lt;h1&gt;Bonjour&lt;/h1&gt;</textarea>
  </label><br><br>
  <button type="submit">Créer</button>
</form></body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();

    if (host !== BASE && !host.endsWith("." + BASE)) {
      return new Response("Not found", { status: 404 });
    }

    const label = host === BASE ? "" : host.slice(0, -(BASE.length + 1));

    // Domaine racine : formulaire d'inscription
    if (label === "" || label === "www") {
      if (url.pathname === "/register" && request.method === "POST") {
        return register(request, env);
      }
      return html(SIGNUP);
    }

    // Sous-domaine : on sert la page enregistrée
    const record = await env.SUBS.get(label, "json");
    if (!record) {
      return html(`<h1>${label}.${BASE} n'est pas encore utilisé</h1>`, 404);
    }
    return html(record.html);
  },
};

async function register(request, env) {
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim().toLowerCase();
  const page = String(form.get("html") ?? "");

  if (!LABEL.test(name) || RESERVED.has(name)) {
    return new Response("Nom invalide ou réservé", { status: 400 });
  }
  if (new TextEncoder().encode(page).length > MAX_SIZE) {
    return new Response("Contenu trop gros", { status: 413 });
  }
  if (await env.SUBS.get(name)) {
    return new Response("Nom déjà pris", { status: 409 });
  }

  await env.SUBS.put(
    name,
    JSON.stringify({ html: page, created: Date.now(), ip: request.headers.get("cf-connecting-ip") })
  );
  return Response.redirect(`https://${name}.${BASE}/`, 303);
}
