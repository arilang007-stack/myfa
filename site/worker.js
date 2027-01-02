// 비밀번호를 아는 사람만 들어오게 하는 문지기. 비밀번호(SITE_PASSWORD)를 안 넣었으면 아무도 못 들어옴
const DAYS = 90, NAME = 'pass';
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');
async function sign(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
// 서명끼리 비교해서 글자 수나 걸린 시간으로 비밀번호를 짐작할 수 없게 함
function same(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const page = (msg, status) => new Response(`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>입장</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101923;color:#e8dcc0;font:18px/1.6 sans-serif}form{display:grid;gap:14px;width:min(320px,86vw)}input,button{font:inherit;padding:12px;border-radius:8px;border:1px solid #8a713f}input{background:#0b121a;color:inherit}button{background:#8a713f;color:#fff}p{margin:0;min-height:1.6em}</style>
<form method="post" action="/__login"><label for="p">비밀번호</label><input id="p" name="p" type="password" autocomplete="current-password" required autofocus><button>들어가기</button><p role="alert">${msg}</p></form></html>`,
  { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
export default {
  async fetch(req, env) {
    const secret = env.SITE_PASSWORD, url = new URL(req.url);
    if (!secret) return page('아직 비밀번호가 설정되지 않았습니다.', 503);
    if (url.pathname === '/__login' && req.method === 'POST') {
      const given = String((await req.formData()).get('p') || '');
      if (!same(await sign(secret, given), await sign(secret, secret))) { await new Promise(r => setTimeout(r, 1000)); return page('비밀번호가 맞지 않습니다.', 401); }
      const until = Date.now() + DAYS * 864e5;
      return new Response(null, { status: 303, headers: { location: '/gpt/app/', 'cache-control': 'no-store', 'set-cookie': `${NAME}=${until}.${await sign(secret, 'pass:' + until)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` } });
    }
    const [until, sig] = (req.headers.get('cookie')?.match(/(?:^|;\s*)pass=([^;]+)/)?.[1] || '').split('.');
    if (!(+until > Date.now()) || !same(sig || '', await sign(secret, 'pass:' + until))) return page('', 401);
    if (url.pathname === '/') return Response.redirect(url.origin + '/gpt/app/', 302);
    const res = await env.ASSETS.fetch(req), out = new Response(res.body, res);
    out.headers.set('cache-control', /^\/assets\//.test(url.pathname) && res.ok ? 'private, max-age=604800' : 'private, no-cache');   // 그림은 일주일 저장해 호출 수를 아낌
    return out;
  },
};
