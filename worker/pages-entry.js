const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
});
const error = (message, status = 400) => json({ error: message }, status);
const newId = () => crypto.randomUUID();
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (value) => new Uint8Array((value.match(/.{1,2}/g) || []).map((x) => parseInt(x, 16)));
const digest = async (value) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));

async function hashPassword(password, salt = hex(crypto.getRandomValues(new Uint8Array(16)))) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: fromHex(salt), iterations: 120000 }, key, 256);
  return salt + "." + hex(new Uint8Array(bits));
}
async function verifyPassword(password, stored) {
  const [salt, expected] = String(stored || "").split(".");
  if (!salt || !expected) return false;
  const actual = (await hashPassword(password, salt)).split(".")[1];
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
function cookieValue(request, name) {
  const source = request.headers.get("Cookie") || "";
  const found = source.split(";").map((x) => x.trim()).find((x) => x.startsWith(name + "="));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : "";
}
function cookie(token, maxAge = 2592000) {
  return "br_session=" + encodeURIComponent(token) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
}
async function currentUser(request, env) {
  const token = cookieValue(request, "br_session");
  if (!token) return null;
  const row = await env.DB.prepare(
    "SELECT u.id,u.email,u.display_name AS displayName,u.role FROM auth_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') LIMIT 1"
  ).bind(await digest(token)).first();
  return row || null;
}
async function childAccess(request, env, childId) {
  const user = await currentUser(request, env);
  if (!user) return { response: error("Silakan masuk ke akun orang tua.", 401) };
  const child = await env.DB.prepare("SELECT id FROM child_profiles WHERE id=? AND parent_user_id=?").bind(childId, user.id).first();
  if (!child) return { response: error("Profil anak tidak ditemukan.", 404) };
  return { user, child };
}
const bodyOf = async (request) => request.json().catch(() => ({}));

async function api(request, env, url) {
  const path = url.pathname.slice(4);
  const method = request.method;
  if (method === "GET" && path === "/health") {
    try { await env.DB.prepare("SELECT 1").first(); return json({ data: { status: "ok", database: "connected", app: "BALIS API" } }); }
    catch { return error("Database D1 belum tersedia.", 503); }
  }
  if (method === "GET" && path === "/audio") return json({ data: {} });

  if (method === "POST" && path === "/auth/register") {
    const input = await bodyOf(request);
    const email = String(input.email || "").trim().toLowerCase();
    const password = String(input.password || "");
    const displayName = String(input.displayName || "").trim();
    if (input.parentConsent !== true) return error("Persetujuan orang tua/wali diperlukan.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error("Alamat email belum benar.");
    if (password.length < 8 || password.length > 128) return error("Kata sandi harus 8–128 karakter.");
    if (displayName.length < 2 || displayName.length > 60) return error("Nama orang tua harus 2–60 karakter.");
    if (await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first()) return error("Email sudah terdaftar. Silakan masuk.", 409);
    const id = newId();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users (id,email,password_hash,display_name,role) VALUES (?,?,?,?,?)").bind(id, email, await hashPassword(password), displayName, "parent"),
      env.DB.prepare("INSERT INTO parent_accounts (user_id,display_name,consent_at) VALUES (?,?,datetime('now'))").bind(id, displayName)
    ]);
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    const days = 30;
    await env.DB.prepare("INSERT INTO auth_sessions (id,user_id,token_hash,expires_at) VALUES (?,?,?,datetime('now', ?))").bind(newId(), id, await digest(token), "+" + days + " days").run();
    return json({ data: { user: { id, email, displayName, role: "parent" } } }, 201, { "Set-Cookie": cookie(token, days * 86400) });
  }

  if (method === "POST" && path === "/auth/login") {
    const input = await bodyOf(request);
    const email = String(input.email || "").trim().toLowerCase();
    const password = String(input.password || "");
    const row = await env.DB.prepare("SELECT id,email,password_hash,display_name,role FROM users WHERE email=?").bind(email).first();
    if (!row || !(await verifyPassword(password, row.password_hash))) return error("Email atau kata sandi tidak cocok.", 401);
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    await env.DB.prepare("INSERT INTO auth_sessions (id,user_id,token_hash,expires_at) VALUES (?,?,?,datetime('now', '+30 days'))").bind(newId(), row.id, await digest(token)).run();
    return json({ data: { user: { id: row.id, email: row.email, displayName: row.display_name, role: row.role } } }, 200, { "Set-Cookie": cookie(token) });
  }

  if (method === "POST" && path === "/auth/logout") {
    const token = cookieValue(request, "br_session");
    if (token) await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash=?").bind(await digest(token)).run();
    return json({ data: { success: true } }, 200, { "Set-Cookie": cookie("", 0) });
  }

  if ((method === "GET" && path === "/auth/me") || (method === "GET" && path === "/children")) {
    const user = await currentUser(request, env);
    if (!user) return error("Belum masuk.", 401);
    const result = await env.DB.prepare("SELECT id,nickname,avatar,age_band AS ageBand,created_at AS createdAt FROM child_profiles WHERE parent_user_id=? ORDER BY created_at").bind(user.id).all();
    if (path === "/children") return json({ data: result.results });
    return json({ data: { user, children: result.results } });
  }

  if (method === "POST" && path === "/children") {
    const user = await currentUser(request, env);
    if (!user) return error("Silakan masuk ke akun orang tua.", 401);
    const input = await bodyOf(request);
    const nickname = String(input.nickname || "").trim();
    if (nickname.length < 1 || nickname.length > 24) return error("Nama panggilan harus 1–24 karakter.");
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM child_profiles WHERE parent_user_id=?").bind(user.id).first();
    const max = await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key='free_child_profile_limit'").first();
    const subscription = await env.DB.prepare("SELECT id FROM subscriptions WHERE user_id=? AND status='active' AND ends_at>datetime('now') LIMIT 1").bind(user.id).first();
    if (!subscription && Number(count?.total || 0) >= Number(max?.setting_value || 1)) return error("Paket gratis memiliki batas satu profil anak.", 403);
    const ageBand = input.ageBand ? String(input.ageBand) : null;
    if (ageBand && !["3-4","5-6","7-8"].includes(ageBand)) return error("Kelompok usia belum valid.");
    const id = newId();
    const avatar = String(input.avatar || "🐻").slice(0, 12);
    await env.DB.prepare("INSERT INTO child_profiles (id,parent_user_id,nickname,avatar,age_band) VALUES (?,?,?,?,?)").bind(id,user.id,nickname,avatar,ageBand).run();
    return json({ data: { id, nickname, avatar, ageBand } }, 201);
  }

  if (method === "GET" && path === "/progress") {
    const childId = url.searchParams.get("childId") || "";
    const access = await childAccess(request, env, childId);
    if (access.response) return access.response;
    const result = await env.DB.prepare("SELECT skill_key AS skillKey,mastery,completed_count AS completed FROM learning_progress WHERE child_id=?").bind(childId).all();
    return json({ data: result.results });
  }

  if (method === "POST" && path === "/progress") {
    const input = await bodyOf(request);
    const childId = String(input.childId || "");
    const access = await childAccess(request, env, childId);
    if (access.response) return access.response;
    const skill = String(input.skillKey || "");
    const valid = ["sounds","letters","syllables","words","sentences","stories","motor","writeLetters","writeSyllables","writeWords","writeSentences","games"];
    const mastery = Math.round(Number(input.mastery));
    const completedRaw = Number(input.completed ?? 1);
    if (!valid.includes(skill) || !Number.isFinite(mastery) || mastery < 0 || mastery > 100 || !Number.isFinite(completedRaw)) return error("Nilai perkembangan tidak valid.");
    const completed = Math.max(0, Math.min(10000, Math.round(completedRaw)));
    await env.DB.prepare("INSERT INTO learning_progress (child_id,skill_key,mastery,completed_count,updated_at) VALUES (?,?,?,?,datetime('now')) ON CONFLICT(child_id,skill_key) DO UPDATE SET mastery=MAX(learning_progress.mastery,excluded.mastery),completed_count=learning_progress.completed_count+excluded.completed_count,updated_at=datetime('now')").bind(childId,skill,mastery,completed).run();
    const writing = skill.startsWith("write") || skill === "motor";
    if (writing) {
      await env.DB.prepare("INSERT INTO writing_progress (id,child_id,target_type,target,attempt_count,best_score,completed,updated_at) VALUES (?,?,?,?,1,?,1,datetime('now')) ON CONFLICT(child_id,target_type,target) DO UPDATE SET attempt_count=attempt_count+1,best_score=MAX(best_score,excluded.best_score),completed=1,updated_at=datetime('now')").bind(newId(),childId,skill,"general",mastery).run();
    } else if (skill !== "games") {
      await env.DB.prepare("INSERT INTO reading_progress (id,child_id,content_type,content_id,correct_count,attempt_count,mastered,updated_at) VALUES (?,?,?,?,1,1,?,datetime('now')) ON CONFLICT(child_id,content_type,content_id) DO UPDATE SET correct_count=correct_count+1,attempt_count=attempt_count+1,mastered=MAX(mastered,excluded.mastered),updated_at=datetime('now')").bind(newId(),childId,skill,"general",mastery >= 80 ? 1 : 0).run();
    }
    return json({ data: { saved: true } });
  }

  if (method === "POST" && path === "/writing-attempts") {
    const input = await bodyOf(request);
    const childId = String(input.childId || "");
    const access = await childAccess(request, env, childId);
    if (access.response) return access.response;
    const target = String(input.target || "").trim().slice(0,24);
    const score = Math.max(0, Math.min(100, Math.round(Number(input.score))));
    const strokes = Array.isArray(input.strokes) ? input.strokes.slice(0,80) : [];
    if (!target || !Number.isFinite(score)) return error("Data latihan menulis tidak valid.");
    const drawingJson = JSON.stringify({ strokes });
    if (drawingJson.length > 180000) return error("Data gambar terlalu besar.", 413);
    await env.DB.prepare("INSERT INTO writing_attempts (id,child_id,target,trace_score,coverage_score,stroke_order_score,completed,drawing_json) VALUES (?,?,?,?,?,?,1,?)").bind(newId(),childId,target,score,score,0,drawingJson).run();
    await env.DB.prepare("INSERT INTO writing_progress (id,child_id,target_type,target,attempt_count,best_score,completed,updated_at) VALUES (?,?,?,?,1,?,1,datetime('now')) ON CONFLICT(child_id,target_type,target) DO UPDATE SET attempt_count=attempt_count+1,best_score=MAX(best_score,excluded.best_score),completed=1,updated_at=datetime('now')").bind(newId(),childId,"canvas",target,score).run();
    return json({ data: { saved: true, score } }, 201);
  }

  if (path === "/admin/lessons") {
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return error("Akses admin diperlukan.", 403);
    if (method === "GET") {
      const lessons = await env.DB.prepare("SELECT id,title,pillar,level_number AS level,status FROM lessons ORDER BY pillar,level_number,sort_order").all();
      return json({ data: lessons.results });
    }
    if (method === "POST") {
      const input = await bodyOf(request);
      const title = String(input.title || "").trim();
      const pillar = String(input.pillar || "baca");
      const level = Math.round(Number(input.level || 1));
      const status = String(input.status || "draft");
      if (title.length < 2 || title.length > 100 || !["baca","tulis"].includes(pillar) || level < 1 || level > 10 || !["draft","published","archived"].includes(status)) return error("Data materi belum valid.");
      const id = newId();
      await env.DB.prepare("INSERT INTO lessons (id,title,pillar,level_number,status,objective,instruction) VALUES (?,?,?,?,?,?,?)").bind(id,title,pillar,level,status,"Tujuan belajar dapat dilengkapi di editor konten.","Instruksi audio dan langkah aktivitas dapat ditambahkan pada CMS lanjutan.").run();
      await env.DB.prepare("INSERT INTO admin_activity_logs (id,admin_user_id,action,entity_type,entity_id) VALUES (?,?,?,?,?)").bind(newId(),user.id,"lesson.create","lesson",id).run();
      return json({ data: { id, title, pillar, level, status } }, 201);
    }
  }

  if (method === "GET" && path === "/admin/summary") {
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return error("Akses admin diperlukan.", 403);
    const [children,lessons,users,sessions] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS total FROM child_profiles").first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM lessons").first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM users").first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM learning_sessions").first()
    ]);
    return json({ data: { children: children?.total || 0, lessons: lessons?.total || 0, users: users?.total || 0, sessions: sessions?.total || 0 } });
  }

  return error("Endpoint tidak ditemukan.", 404);
}

async function unzipRaw(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
function zip16(bytes, offset) { return bytes[offset] | (bytes[offset + 1] << 8); }
function zip32(bytes, offset) { return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0; }
function toBase64(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 0x6000) out += String.fromCharCode(...bytes.subarray(i, Math.min(i + 0x6000, bytes.length)));
  return btoa(out);
}
async function ensureAssets(env) {
  const marker = await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key='static_assets_loaded'").first();
  if (marker?.setting_value === "1") return;
  const archiveUrl = env.BALIS_ASSET_ARCHIVE_URL;
  if (!archiveUrl) throw new Error("BALIS_ASSET_ARCHIVE_URL is missing");
  const response = await fetch(archiveUrl);
  if (!response.ok) throw new Error("Build archive fetch failed: " + response.status);
  const zip = new Uint8Array(await response.arrayBuffer());
  let eocd = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 65558); i--) {
    if (zip32(zip, i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Build archive is not a valid ZIP");
  const entries = zip16(zip, eocd + 10);
  let position = zip32(zip, eocd + 16);
  const wanted = new Set([
    "client/index.html",
    "client/favicon.svg",
    "client/manifest.webmanifest",
    "client/sw.js",
    "client/assets/index-neLWqLbZ.js.gz",
    "client/assets/index-qZCFYC_E.css.gz"
  ]);
  const statements = [env.DB.prepare("DELETE FROM static_assets")];
  let imported = 0;
  for (let n = 0; n < entries; n++) {
    if (zip32(zip, position) !== 0x02014b50) throw new Error("Invalid ZIP central directory");
    const method = zip16(zip, position + 10);
    const compressedSize = zip32(zip, position + 20);
    const nameLength = zip16(zip, position + 28);
    const extraLength = zip16(zip, position + 30);
    const commentLength = zip16(zip, position + 32);
    const localOffset = zip32(zip, position + 42);
    const name = new TextDecoder().decode(zip.subarray(position + 46, position + 46 + nameLength));
    position += 46 + nameLength + extraLength + commentLength;
    if (!wanted.has(name)) continue;
    const localNameLength = zip16(zip, localOffset + 26);
    const localExtraLength = zip16(zip, localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = zip.subarray(dataStart, dataStart + compressedSize);
    let raw;
    if (method === 0) raw = compressed;
    else if (method === 8) raw = await unzipRaw(compressed);
    else throw new Error("Unsupported ZIP compression method: " + method);
    const path = "/" + name.slice("client/".length);
    const b64 = toBase64(raw);
    const mime = name.endsWith(".html") ? "text/html" :
      name.endsWith(".svg") ? "image/svg+xml" :
      name.endsWith(".webmanifest") ? "application/manifest+json" :
      name.endsWith(".js") ? "text/javascript" :
      name.endsWith(".js.gz") ? "text/javascript+gzip" :
      name.endsWith(".css.gz") ? "text/css+gzip" : "application/octet-stream";
    for (let i = 0, index = 0; i < b64.length; i += 8000, index++) {
      statements.push(env.DB.prepare("INSERT INTO static_assets(path,chunk_index,chunk_data,mime_type) VALUES (?,?,?,?)").bind(path, index, b64.slice(i, i + 8000), mime));
    }
    imported++;
  }
  if (imported !== wanted.size) throw new Error("ZIP missing expected BALIS assets: " + imported + "/" + wanted.size);
  statements.push(env.DB.prepare("INSERT INTO app_settings(setting_key,setting_value,updated_at) VALUES ('static_assets_loaded','1',datetime('now')) ON CONFLICT(setting_key) DO UPDATE SET setting_value='1',updated_at=datetime('now')"));
  await env.DB.batch(statements);
}
async function staticFile(path, env, method) {\n  await ensureAssets(env);
  const mapping = {
    "/": ["/index.html", "text/html; charset=utf-8", false],
    "/index.html": ["/index.html", "text/html; charset=utf-8", false],
    "/favicon.svg": ["/favicon.svg", "image/svg+xml", false],
    "/manifest.webmanifest": ["/manifest.webmanifest", "application/manifest+json", false],
    "/sw.js": ["/sw.js", "text/javascript; charset=utf-8", false],
    "/assets/index-neLWqLbZ.js": ["/assets/index-neLWqLbZ.js.gz", "text/javascript; charset=utf-8", true],
    "/assets/index-qZCFYC_E.css": ["/assets/index-qZCFYC_E.css.gz", "text/css; charset=utf-8", true]
  };
  const entry = mapping[path];
  if (!entry) return new Response("Not Found", { status: 404 });
  const [storagePath, contentType, compressed] = entry;
  const rows = await env.DB.prepare("SELECT chunk_data FROM static_assets WHERE path=? ORDER BY chunk_index").bind(storagePath).all();
  if (!rows.results.length) return new Response("Asset belum tersedia: " + path, { status: 503 });
  const encoded = rows.results.map((row) => row.chunk_data).join("");
  const binary = atob(encoded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  let body = new Response(bytes).body;
  if (compressed) body = body.pipeThrough(new DecompressionStream("gzip"));
  const headers = {
    "Content-Type": contentType,
    "Cache-Control": path === "/" || path === "/index.html" ? "no-cache" : "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff"
  };
  return new Response(method === "HEAD" ? null : body, { status: 200, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/__bootstrap") {\n      try { await ensureAssets(env); return json({ data: { loaded: true } }); }\n      catch (err) { console.error("BALIS asset bootstrap error", err); return error("Gagal menyiapkan aset aplikasi.", 503); }\n    }\n    if (url.pathname.startsWith("/api/")) {
      const headers = { "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "strict-origin-when-cross-origin" };
      try {
        const response = await api(request, env, url);
        const merged = new Headers(response.headers);
        for (const [key, value] of Object.entries(headers)) merged.set(key, value);
        return new Response(response.body, { status: response.status, headers: merged });
      } catch (err) {
        console.error("BALIS API error", err);
        return error("Terjadi kesalahan pada server. Coba lagi sebentar.", 500);
      }
    }
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
    try { return await staticFile(url.pathname, env, request.method); }
    catch (err) { console.error("BALIS asset error", err); return new Response("Asset server error", { status: 500 }); }
  }
};
