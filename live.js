// MatBook live follow: sends the scoreboard from the scoring phone to anyone with the link, with no account or server of our own.
// It travels through free public MQTT relays (all of them at once, so one being down or blocked doesn't matter).
// The relays are public, so every message is encrypted: the key is in the link after the #, which browsers never send anywhere.
// Each message is also signed by the scoring phone, and the link carries the signer's fingerprint, so followers can watch but not post.
(function () {
  const RELAYS = window.MATBOOK_RELAYS || ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://mqtt.eclipseprojects.io:443/mqtt"];
  const ROOT = "matbook/v1/";
  const te = new TextEncoder(), td = new TextDecoder(), S = window.crypto && window.crypto.subtle;
  const b64 = (u) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
  const join = (...a) => { const u = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; a.forEach((x) => { u.set(x, o); o += x.length; }); return u; };
  const EC = { name: "ECDSA", namedCurve: "P-256" }, SG = { name: "ECDSA", hash: "SHA-256" };
  const idOf = async (pub) => b64(new Uint8Array(await S.digest("SHA-256", pub)).slice(0, 16));

  // ---- One relay connection: just enough MQTT 3.1.1 (connect, publish, subscribe, ping), reconnecting on its own. ----
  const mstr = (s) => { const u = te.encode(s); return join([u.length >> 8, u.length & 255], u); };
  const packet = (head, body) => { const n = []; let l = body.length; do { let d = l % 128; l = Math.floor(l / 128); n.push(l ? d | 128 : d); } while (l); return join([head], n, body); };
  function relay(url, h) {
    let ws = null, buf = new Uint8Array(0), up = false, dead = false, tries = 0, heard = 0, timer = 0, wait = 0;
    const tx = (u) => { if (ws && ws.readyState === 1) { ws.send(u); return true; } return false; };
    function drop() { const w = ws, was = up; ws = null; up = false; clearTimeout(wait); if (w) { w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) {} } if (was) h.change(); if (!dead) { clearTimeout(timer); timer = setTimeout(open, Math.min(15000, 800 * Math.pow(1.7, tries++)) * (0.7 + Math.random() * 0.6)); } }
    function open() {
      if (dead) return; clearTimeout(timer); buf = new Uint8Array(0);
      try { ws = new WebSocket(url, "mqtt"); } catch (e) { drop(); return; }
      ws.binaryType = "arraybuffer"; wait = setTimeout(drop, 10000);
      ws.onopen = () => tx(packet(0x10, join(mstr("MQTT"), [4, 2, 0, 60], mstr("mb" + b64(rand(12))))));
      ws.onclose = ws.onerror = drop;
      ws.onmessage = (e) => {
        heard = Date.now(); buf = join(buf, new Uint8Array(e.data));
        for (;;) {
          let l = 0, m = 1, i = 1, d; if (buf.length < 2) return;
          do { if (i >= buf.length) return; if (i > 4) { drop(); return; } d = buf[i++]; l += (d & 127) * m; m *= 128; } while (d & 128);
          if (l > 200000) { drop(); return; } if (buf.length < i + l) return;
          const t = buf[0], b = buf.slice(i, i + l); buf = buf.slice(i + l);
          if (t >> 4 === 2) { if (b[1]) { drop(); return; } clearTimeout(wait); up = true; tries = 0; h.subs.forEach((s, k) => tx(packet(0x82, join([0, k + 1], mstr(s), [0])))); h.change(); h.up(api); }
          else if (t >> 4 === 3) { const n = b[0] * 256 + b[1]; h.msg(td.decode(b.slice(2, 2 + n)), b.slice(2 + n + (t & 6 ? 2 : 0)), !!(t & 1)); }
        }
      };
    }
    const api = {
      up: () => up, pub: (topic, data, keep) => up && tx(packet(keep ? 0x31 : 0x30, join(mstr(topic), data))),
      // Phones kill connections in the background without saying so: ask, and start over if nothing comes back.
      check() { if (!up) { if (!ws) { tries = 0; open(); } return; } const at = Date.now(); tx(new Uint8Array([0xc0, 0])); setTimeout(() => { if (up && heard < at) { tries = 0; drop(); } }, 5000); },
      close() { dead = true; clearTimeout(timer); if (up) tx(new Uint8Array([0xe0, 0])); drop(); }
    };
    open(); return api;
  }
  function pool(h) {
    const all = RELAYS.map((u) => relay(u, h)), chk = () => all.forEach((r) => r.check()), vis = () => { if (document.visibilityState === "visible") chk(); };
    const t = setInterval(chk, 25000); document.addEventListener("visibilitychange", vis); window.addEventListener("online", chk);
    return { n: () => all.filter((r) => r.up()).length, pub: (...a) => all.forEach((r) => r.pub(...a)), close() { clearInterval(t); document.removeEventListener("visibilitychange", vis); window.removeEventListener("online", chk); all.forEach((r) => r.close()); } };
  }

  // A room = the link. It stays the same from dual to dual until a new link is made.
  async function makeRoom() {
    const k = await S.generateKey(EC, true, ["sign", "verify"]), pub = new Uint8Array(await S.exportKey("raw", k.publicKey));
    return { id: await idOf(pub), key: b64(rand(16)), pub: b64(pub), jwk: await S.exportKey("jwk", k.privateKey) };
  }
  const aes = (key, use) => S.importKey("raw", unb64(key), "AES-GCM", false, [use]);

  // Scoring side. send(obj) goes out right away; the relays keep the latest one for people who join later.
  async function broadcast(room, on) {
    const sk = await S.importKey("jwk", room.jwk, EC, false, ["sign"]), ak = await aes(room.key, "encrypt"), pub = unb64(room.pub), topic = ROOT + room.id, seen = new Map();
    let last = null, chain = Promise.resolve();
    const count = () => { const cut = Date.now() - 65000; seen.forEach((t, k) => { if (t < cut) seen.delete(k); }); return seen.size; };
    const p = pool({ subs: [topic + "/w"], change: () => on(p ? p.n() : 0, count()), up: (r) => { if (last) r.pub(topic, last, true); },
      msg: (t, d) => { if (d.length === 8 && (seen.size < 5000 || seen.has(b64(d)))) { seen.set(b64(d), Date.now()); on(p.n(), count()); } } });
    return {
      n: () => p.n(), watching: count,
      send(o) { chain = chain.then(async () => { const iv = rand(12), body = join(iv, new Uint8Array(await S.encrypt({ name: "AES-GCM", iv }, ak, te.encode(JSON.stringify(o))))); last = join(pub, new Uint8Array(await S.sign(SG, sk, body)), body); p.pub(topic, last, true); }).catch(() => {}); return chain; },
      wipe() { last = null; p.pub(topic, new Uint8Array(0), true); },
      close() { chain.then(() => setTimeout(() => p.close(), 400)); }
    };
  }
  // Following side. on.msg(obj, late) — late means it's the relay's saved copy, not one just sent.
  async function watch(hash, on) {
    const m = /^#?([\w-]{22})([\w-]{22})$/.exec(hash || ""); if (!m) throw new Error("link");
    const ak = await aes(m[2], "decrypt"), topic = ROOT + m[1], me = rand(8);
    const here = () => { if (document.visibilityState === "visible") p.pub(topic + "/w", me, false); };
    const p = pool({ subs: [topic], change: () => on.state(p ? p.n() : 0), up: (r) => r.pub(topic + "/w", me, false),
      msg: async (t, d, late) => { try {
        if (d.length < 158) return; const pub = d.slice(0, 65), body = d.slice(129);
        if (await idOf(pub) !== m[1] || !await S.verify(SG, await S.importKey("raw", pub, EC, false, ["verify"]), d.slice(65, 129), body)) return;
        on.msg(JSON.parse(td.decode(await S.decrypt({ name: "AES-GCM", iv: body.slice(0, 12) }, ak, body.slice(12)))), late);
      } catch (e) {} } });
    setInterval(here, 25000); p.here = here; return p;
  }
  window.MatLive = { ok: !!S && "WebSocket" in window, makeRoom, broadcast, watch };
})();
