/* ---------------- DES (educational, BigInt-free, bit arrays) ---------------- */
const DES = (() => {
  const IP = [58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7];
  const FP = [40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25];
  const E = [32,1,2,3,4,5,4,5,6,7,8,9,8,9,10,11,12,13,12,13,14,15,16,17,16,17,18,19,20,21,20,21,22,23,24,25,24,25,26,27,28,29,28,29,30,31,32,1];
  const P = [16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25];
  const PC1 = [57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,11,3,60,52,44,36,63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,28,20,12,4];
  const PC2 = [14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2,41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32];
  const SHIFTS = [1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1];
  const S = [
   [[14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7],[0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8],[4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0],[15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13]],
   [[15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10],[3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5],[0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15],[13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9]],
   [[10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8],[13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1],[13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7],[1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12]],
   [[7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15],[13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9],[10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4],[3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14]],
   [[2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9],[14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6],[4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14],[11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3]],
   [[12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11],[10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8],[9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6],[4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13]],
   [[4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1],[13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6],[1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2],[6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12]],
   [[13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7],[1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2],[7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8],[2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11]]
  ];
  const hexToBits = h => { h = h.replace(/\s+/g, '').toUpperCase(); if(!/^[0-9A-F]{16}$/.test(h)) throw new Error('נדרשים בדיוק 16 תווי hex (64 ביט)'); return [...h].flatMap(c => parseInt(c, 16).toString(2).padStart(4, '0').split('').map(Number)); };
  const bitsToHex = b => { let s = ''; for(let i = 0; i < b.length; i += 4) s += parseInt(b.slice(i, i + 4).join(''), 2).toString(16).toUpperCase(); return s; };
  const perm = (bits, t) => t.map(i => bits[i - 1]);
  const xor = (a, b) => a.map((x, i) => x ^ b[i]);
  const rotl = (a, n) => a.slice(n).concat(a.slice(0, n));
  function sbox(i, six){ const row = six[0] * 2 + six[5], col = six[1] * 8 + six[2] * 4 + six[3] * 2 + six[4]; return {row, col, val: S[i][row][col]}; }
  function f(R, K){
    const e = perm(R, E), x = xor(e, K), out = [], boxes = [];
    for(let i = 0; i < 8; i++){ const six = x.slice(6 * i, 6 * i + 6), s = sbox(i, six); boxes.push({six, ...s}); out.push(...s.val.toString(2).padStart(4, '0').split('').map(Number)); }
    return {e, x, s: out, p: perm(out, P), boxes};
  }
  function keys(k64){
    const pc1 = perm(k64, PC1); let C = pc1.slice(0, 28), D = pc1.slice(28); const ks = [];
    for(let i = 0; i < 16; i++){ C = rotl(C, SHIFTS[i]); D = rotl(D, SHIFTS[i]); ks.push({C, D, K: perm(C.concat(D), PC2)}); }
    return {pc1, ks};
  }
  function run(blockHex, keyHex, decrypt){
    const x = hexToBits(blockHex), k = hexToBits(keyHex), sched = keys(k);
    const order = decrypt ? sched.ks.slice().reverse() : sched.ks;
    const ip = perm(x, IP); let L = ip.slice(0, 32), R = ip.slice(32); const rounds = [];
    for(let i = 0; i < 16; i++){ const K = order[i].K, fr = f(R, K); const nR = xor(L, fr.p); rounds.push({i: i + 1, K, f: fr, L: R, R: nR}); L = R; R = nR; }
    const out = perm(R.concat(L), FP);
    return {ip, rounds, out, outHex: bitsToHex(out), sched};
  }
  return {IP, FP, E, P, PC1, PC2, SHIFTS, S, hexToBits, bitsToHex, sbox, run, keys};
})();


/* ---------------- helpers ---------------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function big(id){ const v = $(id).value.trim(); if(!/^-?\d+$/.test(v)) throw new Error('הערך "' + v + '" אינו מספר שלם'); return BigInt(v); }
const mod = (a, n) => ((a % n) + n) % n;
function gcd(a, b){ a = a < 0n ? -a : a; b = b < 0n ? -b : b; while(b){ [a, b] = [b, a % b]; } return a; }
function isPrime(n){ if(n < 2n) return false; if(n < 4n) return true; if(n % 2n === 0n) return false; for(let i = 3n; i * i <= n; i += 2n){ if(n % i === 0n) return false; } return true; }
function factor(n){ const f = []; let d = 2n; while(d * d <= n){ let k = 0; while(n % d === 0n){ n /= d; k++; } if(k) f.push([d, k]); d += d === 2n ? 1n : 2n; } if(n > 1n) f.push([n, 1]); return f; }
const factStr = f => f.map(([p, k]) => k > 1 ? p + '^' + k : '' + p).join(' · ');
function powmod(x, e, n){ let r = 1n; x = mod(x, n); while(e > 0n){ if(e & 1n) r = r * x % n; x = x * x % n; e >>= 1n; } return r; }
function table(head, rows, hlLast){
  let h = '<div class="tbl-wrap"><table><tr>' + head.map(x => '<th class="num">' + x + '</th>').join('') + '</tr>';
  rows.forEach((r, i) => { h += '<tr' + (hlLast && i === rows.length - 1 ? ' class="hl"' : '') + '>' + r.map(x => '<td class="num">' + x + '</td>').join('') + '</tr>'; });
  return h + '</table></div>';
}
function fail(out, e){ $(out).innerHTML = '<p class="msg-bad">' + esc(e.message) + '</p>'; }

/* ---------------- Caesar ---------------- */
function shift(t, k){ return t.toUpperCase().replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 26 * 10) % 26 + 65)); }
function caesarRun(){ const t = $('cz-in').value, k = parseInt($('cz-k').value) || 0; $('cz-out').textContent = 'k = ' + k + ' :  ' + t.toUpperCase() + '  →  ' + shift(t, k); }
function caesarBrute(){ const t = $('cz-in').value; let s = 'Trying all keys (decryption = shift by −k):\n'; for(let k = 1; k <= 25; k++){ s += 'k=' + String(k).padStart(2) + ' : ' + shift(t, -k) + '\n'; } $('cz-out').textContent = s; }

/* ---------------- XOR ---------------- */
function xorRun(){
  let p = $('xr-p').value.trim(), k = $('xr-k').value.trim();
  let pb = /^[01]{8}$/.test(p) ? p : (p.length ? p.charCodeAt(0).toString(2).padStart(8, '0').slice(-8) : '00000000');
  if(!/^[01]{8}$/.test(k)){ $('xr-out').textContent = 'The key must be exactly 8 bits (0/1).'; return; }
  const x = (a, b) => [...a].map((c, i) => c === b[i] ? '0' : '1').join('');
  const c = x(pb, k), back = x(c, k);
  const ch = s => { const v = parseInt(s, 2); return v >= 32 && v < 127 ? ' (' + String.fromCharCode(v) + ')' : ''; };
  $('xr-out').textContent = 'Plaintext : ' + pb + ch(pb) + '\nKey       : ' + k + '\n            --------  XOR\nCiphertext: ' + c + '\nKey       : ' + k + '\n            --------  XOR\nDecrypted : ' + back + ch(back) + (back === pb ? '   ✓ identical' : '');
}

/* ---------------- EEA ---------------- */
function eeaRows(a, b){
  const rows = [[0, a, '—', 1n, 0n], [1, b, '—', 0n, 1n]];
  while(rows[rows.length - 1][1] !== 0n){
    const [, r0, , s0, t0] = rows[rows.length - 2], [, r1, , s1, t1] = rows[rows.length - 1];
    const q = r0 / r1; rows.push([rows.length, r0 - q * r1, q, s0 - q * s1, t0 - q * t1]);
  }
  return rows;
}
function eeaHtml(a, b){
  const rows = eeaRows(a, b);
  const g = rows[rows.length - 2][1];
  const shown = rows.slice(0, -1);   // drop the final r=0 row for readability
  let h = table(['i', 'r', 'q', 's', 't', 's·' + a + ' + t·' + b], shown.map(r => [r[0], r[1], r[2], r[3], r[4], r[3] * a + r[4] * b]), true);
  const last = shown[shown.length - 1];
  h += '<div class="out rtl">';
  h += 'gcd(' + a + ', ' + b + ') = <b class="ltr">' + g + '</b>. ';
  if(g === 1n){
    const inv = mod(last[4], a);
    h += 'ההופכי של <span class="ltr">' + b + '</span> מודולו <span class="ltr">' + a + '</span> הוא <span class="ltr">t = ' + last[4] + '</span>' + (last[4] < 0n ? ' ← שלילי, מוסיפים ' + a + ': <b class="ltr">' + inv + '</b>' : ' = <b class="ltr">' + inv + '</b>') +
         '.<br>בדיקה: <span class="ltr">' + b + ' · ' + inv + ' = ' + (b * inv) + ' = ' + (b * inv / a) + '·' + a + ' + ' + (b * inv % a) + '</span> <span class="msg-ok">✓</span>';
  } else h += '<span class="msg-bad">ה־gcd אינו 1 — אין הופכי מודולרי.</span>';
  return h + '</div>';
}
function eeaRun(){ try{ const a = big('ee-a'), b = big('ee-b'); if(a <= 0n || b <= 0n) throw new Error('הכנס מספרים חיוביים'); $('ee-out').innerHTML = eeaHtml(a, b); } catch(e){ fail('ee-out', e); } }

/* ---------------- Square & Multiply ---------------- */
function samTrace(x, e, n){
  const bits = e.toString(2), rows = []; let z = mod(x, n), sq = 0, mu = 0;
  rows.push(['1', 'start', '—', '—', z]);
  for(const b of bits.slice(1)){
    const before = z; z = z * z % n; sq++;
    let sqs = before + '² = ' + (before * before) + ' ≡ ' + z;
    if(b === '1'){ const s = z; z = z * mod(x, n) % n; mu++; rows.push([b, 'Sq + Mul', sqs, s + '·' + mod(x, n) + ' = ' + (s * mod(x, n)) + ' ≡ ' + z, z]); }
    else rows.push([b, 'Sq', sqs, '—', z]);
  }
  return {bits, rows, sq, mu, z};
}
function samHtml(x, e, n){
  if(e <= 0n) throw new Error('המעריך חייב להיות חיובי');
  const t = samTrace(x, e, n);
  let h = '<div class="out rtl">המעריך בבינארי: <span class="ltr">' + e + ' = ' + t.bits + '₂</span> (' + t.bits.length + ' ביטים)</div>';
  h += table(['bit', 'action', 'square (mod ' + n + ')', 'multiply by ' + mod(x, n), 'z'], t.rows, true);
  h += '<div class="out rtl">התוצאה: <b class="ltr">' + x + '^' + e + ' mod ' + n + ' = ' + t.z + '</b> · ריבועים: ' + t.sq + ' · כפלים: ' + t.mu + ' · סה״כ ' + (t.sq + t.mu) + ' פעולות (נאיבי: <span class="ltr">' + (e - 1n) + '</span>)</div>';
  return h;
}
function samRun(){ try{ const n = big('sm-n'); if(n < 2n) throw new Error('n חייב להיות לפחות 2'); $('sm-out').innerHTML = samHtml(big('sm-x'), big('sm-e'), n); } catch(e){ fail('sm-out', e); } }

/* ---------------- RSA ---------------- */
function rsaRun(){
  try{
    const p = big('rsa-p'), q = big('rsa-q'), M = big('rsa-m');
    if(!isPrime(p)) throw new Error('p = ' + p + ' אינו ראשוני (' + factStr(factor(p)) + ')');
    if(!isPrime(q)) throw new Error('q = ' + q + ' אינו ראשוני (' + factStr(factor(q)) + ')');
    if(p === q) throw new Error('p ו־q חייבים להיות שונים');
    const n = p * q, ph = (p - 1n) * (q - 1n);
    let e, ev = $('rsa-e').value.trim();
    if(ev === ''){ e = 3n; while(gcd(e, ph) !== 1n) e += 2n; } else e = BigInt(ev);
    let h = '<h4>שלבים 1–3</h4><div class="out">n    = ' + p + ' · ' + q + ' = ' + n + '\nφ(n) = (' + p + '−1)(' + q + '−1) = ' + (p - 1n) + ' · ' + (q - 1n) + ' = ' + ph + ' = ' + factStr(factor(ph)) + '</div>';
    h += '<h4>שלב 4 — בדיקת e</h4>';
    if(e <= 1n || e >= ph){ $('rsa-out').innerHTML = h + '<p class="msg-bad">e חייב לקיים 1 &lt; e &lt; φ(n)</p>'; return; }
    const g = gcd(e, ph);
    h += '<div class="out">gcd(' + e + ', ' + ph + ') = ' + g + (g === 1n ? '   ✓ valid' : '   ✗ not valid — choose another e') + '</div>';
    if(g !== 1n){ $('rsa-out').innerHTML = h; return; }
    h += '<h4>שלב 5 — d בעזרת אוקלידס המורחב</h4>' + eeaHtml(ph, e);
    const d = mod(eeaRows(ph, e).slice(-2)[0][4], ph);
    h += '<h4>שלב 6 — המפתחות</h4><div class="out">public  (n, e) = (' + n + ', ' + e + ')\nprivate (n, d) = (' + n + ', ' + d + ')</div>';
    if(M < 0n) throw new Error('M חייב להיות אי־שלילי');
    if(M >= n) h += '<p class="msg-bad">⚠️ M = ' + M + ' ≥ n = ' + n + ' — הפענוח יחזיר את M mod n = ' + (M % n) + ' ולא את M (ראו שאלה 2 בתרגיל).</p>';
    h += '<h4>הצפנה: <span class="ltr">C = ' + M + '^' + e + ' mod ' + n + '</span></h4>' + samHtml(M, e, n);
    const C = powmod(M, e, n);
    h += '<h4>פענוח: <span class="ltr">M = ' + C + '^' + d + ' mod ' + n + '</span></h4>' + samHtml(C, d, n);
    const back = powmod(C, d, n);
    h += '<p class="' + (back === M ? 'msg-ok' : 'msg-bad') + '">' + (back === M ? '✓ הפענוח החזיר את M = ' + M : '✗ הפענוח החזיר ' + back + ' ולא ' + M) + '</p>';
    $('rsa-out').innerHTML = h;
  } catch(e){ fail('rsa-out', e); }
}

/* ---------------- groups ---------------- */
function groupRun(){
  try{
    const p = Number(big('gr-p'));
    if(p < 3 || p > 200 || !isPrime(BigInt(p))) throw new Error('הכנס ראשוני בין 3 ל־200');
    const pf = factor(BigInt(p - 1)).map(x => Number(x[0]));
    let rows = [], gens = [];
    for(let a = 1; a < p; a++){
      let v = a, k = 1, seq = [a]; while(v !== 1){ v = v * a % p; k++; seq.push(v); }
      const isG = k === p - 1; if(isG) gens.push(a);
      const test = pf.map(q => a + '^' + ((p - 1) / q) + '≡' + Number(powmod(BigInt(a), BigInt((p - 1) / q), BigInt(p)))).join(' , ');
      rows.push('<tr' + (isG ? ' class="good"' : '') + '><td class="num">' + a + '</td><td class="num">' + (seq.length > 24 ? seq.slice(0, 24).join(' ') + ' …' : seq.join(' ')) + '</td><td class="num">' + k + '</td><td class="num">' + test + '</td><td>' + (isG ? 'כן ★' : 'לא') + '</td></tr>');
    }
    let h = '<div class="out rtl">גודל החבורה <span class="ltr">p − 1 = ' + (p - 1) + ' = ' + factStr(factor(BigInt(p - 1))) + '</span>. יוצרים: <b class="ltr">{' + gens.join(', ') + '}</b> — סה״כ ' + gens.length + ' = φ(' + (p - 1) + ') ✓</div>';
    h += '<div class="tbl-wrap"><table><tr><th>a</th><th>a¹, a², … עד 1</th><th>סדר</th><th>מבחן היוצר</th><th>יוצר?</th></tr>' + rows.join('') + '</table></div>';
    $('gr-out').innerHTML = h;
  } catch(e){ fail('gr-out', e); }
}

/* ---------------- Diffie-Hellman ---------------- */
function dhRun(){
  try{
    const p = big('dh-p'), g = big('dh-g'), a = big('dh-a'), b = big('dh-b');
    if(!isPrime(p)) throw new Error('p חייב להיות ראשוני');
    if(g <= 1n || g >= p) throw new Error('g חייב להיות בטווח 2 … p−1');
    let h = '';
    const pf = factor(p - 1n).map(x => x[0]);
    const tests = pf.map(q => [q, powmod(g, (p - 1n) / q, p)]);
    const isGen = tests.every(t => t[1] !== 1n);
    h += '<h4>שלב 0 — האם g יוצר?</h4><div class="out">p − 1 = ' + (p - 1n) + ' = ' + factStr(factor(p - 1n)) + '\n' + tests.map(t => g + '^(' + (p - 1n) + '/' + t[0] + ') = ' + g + '^' + ((p - 1n) / t[0]) + ' mod ' + p + ' = ' + t[1] + (t[1] === 1n ? '   ✗ = 1' : '   ≠ 1')).join('\n') + '\n→ ' + (isGen ? 'g is a generator ✓' : 'g is NOT a generator ✗') + '</div>';
    if(a < 2n || a > p - 2n || b < 2n || b > p - 2n) h += '<p class="msg-bad">⚠️ מומלץ לבחור סודות בטווח 2 … p−2</p>';
    const A = powmod(g, a, p), B = powmod(g, b, p);
    h += '<h4>אליס: <span class="ltr">A = ' + g + '^' + a + ' mod ' + p + '</span></h4>' + samHtml(g, a, p);
    h += '<h4>בוב: <span class="ltr">B = ' + g + '^' + b + ' mod ' + p + '</span></h4>' + samHtml(g, b, p);
    h += '<div class="out rtl">על הערוץ (איב רואה): <span class="ltr">p = ' + p + ', g = ' + g + ', A = ' + A + ', B = ' + B + '</span></div>';
    h += '<h4>אליס: <span class="ltr">K = B^a = ' + B + '^' + a + ' mod ' + p + '</span></h4>' + samHtml(B, a, p);
    h += '<h4>בוב: <span class="ltr">K = A^b = ' + A + '^' + b + ' mod ' + p + '</span></h4>' + samHtml(A, b, p);
    const K1 = powmod(B, a, p), K2 = powmod(A, b, p);
    h += '<p class="' + (K1 === K2 ? 'msg-ok' : 'msg-bad') + '">' + (K1 === K2 ? '✓ שני הצדדים קיבלו K = ' + K1 + ' (בדיקה: g^(ab) mod p = ' + powmod(g, a * b, p) + ')' : '✗ שונה') + '</p>';
    $('dh-out').innerHTML = h;
  } catch(e){ fail('dh-out', e); }
}

/* ---------------- BSGS ---------------- */
function bsgsRun(){
  try{
    const p = big('bs-p'), g = big('bs-g'), y = big('bs-y');
    if(!isPrime(p) || p > 1000000n) throw new Error('p חייב להיות ראשוני עד 1,000,000');
    const n = p - 1n; let m = 0n; while(m * m < n) m++;
    const T = new Map(), baby = [];
    for(let j = 0n; j < m; j++){ const v = powmod(g, j, p); if(!T.has(v)) T.set(v, j); baby.push([j, v]); }
    const gm = powmod(g, m, p), ginv = powmod(gm, p - 2n, p);
    let h = '<div class="out">n = ' + n + ' ,  m = ⌈√' + n + '⌉ = ' + m + '\nγ = g^m = ' + g + '^' + m + ' mod ' + p + ' = ' + gm + ' ,  γ⁻¹ = ' + ginv + '   (check: ' + gm + '·' + ginv + ' mod ' + p + ' = ' + (gm * ginv % p) + ')</div>';
    h += '<h4>צעדי תינוק</h4>' + (m <= 40n ? table(['j', 'g^j mod ' + p], baby.map(r => [r[0], r[1]])) : '<div class="out rtl">(' + m + ' ערכים — הטבלה גדולה מדי להצגה)</div>');
    let cur = mod(y, p), giant = [], found = null;
    for(let i = 0n; i < m; i++){
      if(T.has(cur)){ found = [i, T.get(cur)]; giant.push([i, cur, 'j = ' + T.get(cur) + ' ✓']); break; }
      giant.push([i, cur, '—']); cur = cur * ginv % p;
    }
    h += '<h4>צעדי ענק</h4>' + table(['i', 'β·γ^(−i)', 'in table?'], giant.slice(-40), !!found);
    if(found){ const x = found[0] * m + found[1]; h += '<p class="msg-ok">x = i·m + j = ' + found[0] + '·' + m + ' + ' + found[1] + ' = ' + x + ' · בדיקה: ' + g + '^' + x + ' mod ' + p + ' = ' + powmod(g, x, p) + '</p>'; }
    else h += '<p class="msg-bad">לא נמצא פתרון — ייתכן ש־g אינו יוצר ו־β לא בתת־החבורה שלו.</p>';
    $('bs-out').innerHTML = h;
  } catch(e){ fail('bs-out', e); }
}

/* ---------------- static diagrams built by script ---------------- */
(function clock(){
  const g = document.getElementById('clk'); if(!g) return; let s = '';
  for(let h = 0; h < 24; h++){ const a = h / 24 * 2 * Math.PI, x = 150 + 92 * Math.sin(a), y = 150 - 92 * Math.cos(a) + 5;
    s += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (h === 8 ? ' fill="#b91c1c" font-size="18"' : h === 12 ? ' fill="#64748b" font-size="18"' : '') + '>' + h + '</text>'; }
  g.innerHTML = s;
})();
(function cyc(){
  const svg = document.getElementById('cyc-svg'); if(!svg) return; const p = 11;
  const pos = k => { const a = (k - 1) / 10 * 2 * Math.PI; return [Math.sin(a), -Math.cos(a)]; };
  let s = '<defs><marker id="cy" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#0f766e"/></marker><marker id="cy2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#b45309"/></marker></defs>';
  const draw = (cx, base, col, mk, title) => {
    const R = 105; let pts = {}; for(let v = 1; v <= 10; v++){ const [sx, sy] = pos(v); pts[v] = [cx + R * sx, 150 + R * sy]; }
    let seq = [], v = 1; do { v = v * base % p; seq.push(v); } while(v !== 1);
    let prev = 1, arrows = '';
    seq.forEach(w => { const [x1, y1] = pts[prev], [x2, y2] = pts[w]; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
      arrows += '<line x1="' + (x1 + dx / L * 16).toFixed(1) + '" y1="' + (y1 + dy / L * 16).toFixed(1) + '" x2="' + (x2 - dx / L * 18).toFixed(1) + '" y2="' + (y2 - dy / L * 18).toFixed(1) + '" stroke="' + col + '" stroke-width="1.8" marker-end="url(#' + mk + ')"/>'; prev = w; });
    let nodes = ''; for(let w = 1; w <= 10; w++){ const on = seq.includes(w); const [x, y] = pts[w];
      nodes += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="15" fill="' + (on ? '#fff' : '#eee') + '" stroke="' + (on ? col : '#bbb') + '" stroke-width="2"/><text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" text-anchor="middle" font-size="14" fill="' + (on ? '#14213d' : '#aaa') + '">' + w + '</text>'; }
    return arrows + nodes + '<text x="' + cx + '" y="285" text-anchor="middle" font-size="15" font-weight="700">' + title + '</text>';
  };
  s += draw(155, 2, '#0f766e', 'cy', 'powers of 2 : ord = 10') + draw(465, 3, '#b45309', 'cy2', 'powers of 3 : ord = 5');
  svg.innerHTML = s;
})();

/* ---------------- quiz ---------------- */
const QUIZ = [
 ['לפי עקרון קרקהוף, מה חייב להישאר סודי?', ['האלגוריתם', 'המפתח בלבד', 'גם האלגוריתם וגם המפתח', 'אורך ההודעה'], 1, 'כל המערכת יכולה להיות ציבורית; הביטחון נשען רק על המפתח.'],
 ['למה צופן החלפה נשבר למרות <span class="ltr">26! ≈ 2^88</span> מפתחות?', ['כי אפשר לנסות את כל המפתחות', 'כי תדירות האותיות נשמרת', 'כי המפתח קצר מההודעה', 'כי הוא משתמש ב־XOR'], 1, 'ניתוח תדירויות: ההחלפה משנה את שם האות אבל לא את שכיחותה.'],
 ['מה קורה אם משתמשים באותו מפתח OTP פעמיים?', ['שום דבר, OTP תמיד בטוח', 'התוקף מקבל את המפתח ישירות', '<span class="ltr">C1 ⊕ C2 = P1 ⊕ P2</span> — המפתח מתבטל', 'ההודעה השנייה לא ניתנת לפענוח'], 2, 'המפתח מתבטל ב־XOR ונשאר XOR של שתי ההודעות.'],
 ['מה התכונה של ECB שמאפשרת את התקפת החלפת הבלוקים?', ['כל בלוק מוצפן בנפרד עם אותו מפתח', 'הוא משתמש ב־IV אקראי', 'הוא צופן זרם', 'המפתח קצר מדי'], 0, 'בלוקים עצמאיים ← אפשר להזיז ולהחליף אותם והפענוח עדיין מצליח.'],
 ['<span class="ltr">p = 7, q = 11</span>. מהו <span class="ltr">φ(n)</span>?', ['77', '60', '70', '66'], 1, '<span class="ltr">(7−1)(11−1) = 6 · 10 = 60</span>.'],
 ['עם <span class="ltr">φ(n) = 60</span>, איזה e חוקי?', ['e = 6', 'e = 15', 'e = 7', 'e = 10'], 2, 'רק 7 זר ל־60 (<span class="ltr">gcd(7,60)=1</span>). ההופכי: <span class="ltr">d = 43</span>, כי <span class="ltr">7·43 = 301 = 5·60 + 1</span>.'],
 ['כמה ביטים של המעריך גורמים לפעולת כפל באלגוריתם ריבוע וכפל?', ['כל הביטים', 'רק ביטי 1 (חוץ מהראשון)', 'רק ביטי 0', 'אף אחד'], 1, '"ריבוע תמיד, כפל רק על 1". הביט הראשון הוא נקודת ההתחלה <span class="ltr">z = x</span>.'],
 ['בהתקפת ערוץ צד על RSA, מה חושף שהביט של d הוא 1?', ['זמן/הספק ארוך יותר — יש גם ריבוע וגם כפל', 'הודעת שגיאה', 'גודל הטקסט המוצפן', 'ה־IV'], 0, 'ביט 1 = ריבוע + כפל, ביט 0 = רק ריבוע; העקבה מסגירה את הביטים.'],
 ['ב־<span class="ltr">Z11*</span>, מה הסדר של 10?', ['10', '5', '2', '1'], 2, '<span class="ltr">10 ≡ −1</span>, ולכן <span class="ltr">10² ≡ 1</span>.'],
 ['ב־DH, אליס קיבלה B מבוב. איך היא מחשבת את המפתח?', ['<span class="ltr">K = A^b</span>', '<span class="ltr">K = B^a mod p</span>', '<span class="ltr">K = g^B mod p</span>', '<span class="ltr">K = A · B mod p</span>'], 1, 'אליס מכירה את a ואת B: <span class="ltr">K = B^a = g^(ab)</span>.'],
 ['מה סיבוכיות הזמן של Baby-Step Giant-Step בחבורה בגודל n?', ['O(n)', 'O(log n)', 'O(√n)', 'O(1)'], 2, 'שני חלקים של <span class="ltr">m = ⌈√n⌉</span> צעדים כל אחד.'],
 ['מה שורש הבעיה בהתקפת MITM על DH?', ['ה־DLP קל', 'p קטן מדי', 'אין אימות של הצדדים', 'g אינו יוצר'], 2, 'איב לא פותרת DLP; היא פשוט מתחזה לכל צד. הפתרון: חתימות/תעודות.']
];
(function buildQuiz(){
  const box = $('quiz-box'); if(!box) return; let score = 0, answered = 0;
  QUIZ.forEach((q, i) => {
    const d = document.createElement('div'); d.className = 'box exercise';
    d.innerHTML = '<div class="box-head">שאלה ' + (i + 1) + '</div><div class="box-body"><p>' + q[0] + '</p><div class="chips">' + q[1].map((o, j) => '<button class="ghost" data-j="' + j + '">' + o + '</button>').join('') + '</div><p class="fb" style="display:none"></p></div>';
    d.querySelectorAll('button').forEach(b => b.onclick = () => {
      if(d.dataset.done) return; d.dataset.done = 1; answered++;
      const j = +b.dataset.j, ok = j === q[2]; if(ok) score++;
      d.querySelectorAll('button').forEach(x => { const k = +x.dataset.j; x.style.background = k === q[2] ? '#15803d' : (k === j ? '#b91c1c' : '#e7ecf5'); x.style.color = (k === q[2] || k === j) ? '#fff' : '#14213d'; });
      const fb = d.querySelector('.fb'); fb.style.display = 'block'; fb.innerHTML = '<span class="' + (ok ? 'msg-ok' : 'msg-bad') + '">' + (ok ? '✓ נכון.' : '✗ לא בדיוק.') + '</span> ' + q[3];
      $('quiz-score').textContent = 'ציון: ' + score + ' / ' + answered + (answered === QUIZ.length ? ' — סיימת!' : '');
    });
    box.appendChild(d);
  });
})();

/* ---------------- sidebar: active link + progress ---------------- */
(function nav(){
  const links = [...document.querySelectorAll('nav.side a[href^="#"]')];
  const targets = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  function upd(){
    if (!targets.length) return; let cur = targets[0];
    for(const t of targets){ if(t.getBoundingClientRect().top < 120) cur = t; }
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur.id));
    const h = document.documentElement, pr = $('prog'); if (pr) pr.style.width = (100 * h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + '%';
  }
  addEventListener('scroll', upd, {passive: true}); upd();
  links.forEach(a => a.addEventListener('click', () => document.querySelector('nav.side').classList.remove('open')));
})();

/* run labs once with defaults */
[caesarRun, xorRun, eeaRun, samRun, rsaRun, groupRun, dhRun, bsgsRun].forEach(f => { try { f(); } catch(e) {} });
/* ---------------- chapter 4 labs ---------------- */
const g6 = b => b.join('').match(/.{1,6}/g).join(' ');
const g4 = b => b.join('').match(/.{1,4}/g).join(' ');
function sboxRun(){
  try{
    const i = +$('sb-i').value - 1, x = $('sb-x').value.trim();
    if(!/^[01]{6}$/.test(x)) throw new Error('נדרשים בדיוק 6 ביטים (0/1)');
    const r = DES.sbox(i, x.split('').map(Number));
    let h = '<div class="out rtl">שורה = הביטים החיצוניים <span class="ltr">' + x[0] + x[5] + '₂ = ' + r.row + '</span> · עמודה = הביטים הפנימיים <span class="ltr">' + x.slice(1, 5) + '₂ = ' + r.col + '</span> ← <b class="ltr">S' + (i + 1) + '(' + x + ') = ' + r.val + ' = ' + r.val.toString(2).padStart(4, '0') + '</b></div>';
    h += '<div class="tbl-wrap"><table dir="ltr" class="ltr-table"><tr><th>S' + (i + 1) + '</th>' + [...Array(16).keys()].map(c => '<th class="num">' + c + '</th>').join('') + '</tr>';
    DES.S[i].forEach((row, ri) => { h += '<tr><th class="num">' + ri + '</th>' + row.map((v, ci) => '<td class="num"' + (ri === r.row && ci === r.col ? ' style="background:#f2b84b;font-weight:800"' : (ri === r.row || ci === r.col ? ' style="background:#fff8e7"' : '')) + '>' + v + '</td>').join('') + '</tr>'; });
    $('sb-out').innerHTML = h + '</table></div>';
  } catch(e){ fail('sb-out', e); }
}
function desRun(dec){
  try{
    const r = DES.run($('des-x').value, $('des-k').value, dec);
    let h = '<div class="out">IP(x) = ' + DES.bitsToHex(r.ip) + '   →  L0 = ' + DES.bitsToHex(r.ip.slice(0, 32)) + ' , R0 = ' + DES.bitsToHex(r.ip.slice(32)) + '\n' + (dec ? 'decryption: round keys used in reverse order (K16 … K1)' : 'encryption: round keys K1 … K16') + '</div>';
    h += table(['round', 'key used (hex)', 'f(R, K) (hex)', 'L', 'R'], r.rounds.map(x => [x.i, (dec ? 'K' + (17 - x.i) : 'K' + x.i) + ' = ' + DES.bitsToHex(x.K.concat([0,0,0,0])).slice(0, 12), DES.bitsToHex(x.f.p), DES.bitsToHex(x.L), DES.bitsToHex(x.R)]), false);
    h += '<div class="out">swap → (R16, L16) , IP⁻¹  →  ' + (dec ? 'plaintext' : 'ciphertext') + ' = <b>' + r.outHex + '</b></div>';
    $('des-out').innerHTML = h;
  } catch(e){ fail('des-out', e); }
}
function avalancheRun(){
  try{
    const x = $('av-x').value, k = $('av-k').value, b = +$('av-b').value;
    if(!(b >= 1 && b <= 64)) throw new Error('ביט בין 1 ל־64');
    const bits = DES.hexToBits(x); bits[b - 1] ^= 1; const x2 = DES.bitsToHex(bits);
    const a = DES.run(x, k), c = DES.run(x2, k);
    const diff = a.out.map((v, i) => v !== c.out[i] ? '^' : ' ').join('');
    const n = a.out.filter((v, i) => v !== c.out[i]).length;
    const per = a.rounds.map((r, i) => { const A = r.L.concat(r.R), C = c.rounds[i].L.concat(c.rounds[i].R); return A.filter((v, j) => v !== C[j]).length; });
    let h = '<div class="out">x  = ' + x.toUpperCase() + '\nx\' = ' + x2 + '   (bit ' + b + ' flipped)\n\ny  = ' + g4(a.out) + '\ny\' = ' + g4(c.out) + '\n     ' + diff.match(/.{1,4}/g).join(' ') + '</div>';
    h += '<div class="out rtl">בפלט השתנו <b>' + n + ' מתוך 64</b> ביטים (' + Math.round(n / 64 * 100) + '%). המטרה: בערך חצי.</div>';
    h += table(['after round'].concat(per.map((_, i) => i + 1)), [['bits different'].concat(per)]);
    $('av-out').innerHTML = h;
  } catch(e){ fail('av-out', e); }
}
[sboxRun, avalancheRun, () => desRun(false)].forEach(f => { try { f(); } catch(e) {} });
/* ---------------- AES-128 (educational) ---------------- */
const AES = (() => {
  // GF(2^8) multiply modulo x^8 + x^4 + x^3 + x + 1
  const gmul = (a, b) => { let p = 0; for(let i = 0; i < 8; i++){ if(b & 1) p ^= a; const hi = a & 0x80; a = (a << 1) & 0xff; if(hi) a ^= 0x1b; b >>= 1; } return p; };
  const SBOX = new Array(256), INV = new Array(256);
  for(let x = 0; x < 256; x++){
    let inv = 0; if(x) for(let y = 1; y < 256; y++) if(gmul(x, y) === 1){ inv = y; break; }
    let s = inv; for(let i = 1; i <= 4; i++) s ^= ((inv << i) | (inv >> (8 - i))) & 0xff;
    SBOX[x] = s ^ 0x63; INV[SBOX[x]] = x;
  }
  const RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];
  const hex2 = v => v.toString(16).padStart(2, '0');
  function parse(h){ h = h.replace(/\s+/g, '').toLowerCase(); if(!/^[0-9a-f]{32}$/.test(h)) throw new Error('נדרשים בדיוק 32 תווי hex (128 ביט)'); return h.match(/../g).map(x => parseInt(x, 16)); }
  // state as column-major 16 bytes: s[r + 4c]
  const sub = s => s.map(b => SBOX[b]);
  const shift = s => { const o = s.slice(); for(let r = 1; r < 4; r++) for(let c = 0; c < 4; c++) o[r + 4 * c] = s[r + 4 * ((c + r) % 4)]; return o; };
  const mix = s => { const o = s.slice(); for(let c = 0; c < 4; c++){ const a = s.slice(4 * c, 4 * c + 4);
      o[4*c]   = gmul(a[0],2) ^ gmul(a[1],3) ^ a[2] ^ a[3];
      o[4*c+1] = a[0] ^ gmul(a[1],2) ^ gmul(a[2],3) ^ a[3];
      o[4*c+2] = a[0] ^ a[1] ^ gmul(a[2],2) ^ gmul(a[3],3);
      o[4*c+3] = gmul(a[0],3) ^ a[1] ^ a[2] ^ gmul(a[3],2); } return o; };
  const add = (s, k) => s.map((b, i) => b ^ k[i]);
  function expand(key){
    const w = []; for(let i = 0; i < 4; i++) w.push(key.slice(4 * i, 4 * i + 4));
    for(let i = 4; i < 44; i++){ let t = w[i - 1].slice();
      if(i % 4 === 0){ t = [t[1], t[2], t[3], t[0]].map(b => SBOX[b]); t[0] ^= RCON[i / 4 - 1]; }
      w.push(w[i - 4].map((b, j) => b ^ t[j])); }
    const rk = []; for(let r = 0; r <= 10; r++) rk.push([].concat(w[4*r], w[4*r+1], w[4*r+2], w[4*r+3]));
    return rk;
  }
  function encrypt(ptHex, keyHex){
    const rk = expand(parse(keyHex)); let s = add(parse(ptHex), rk[0]); const trace = [{r: 0, start: null, ark: s, key: rk[0]}];
    for(let r = 1; r <= 10; r++){
      const st = {r, start: s}; st.sb = sub(s); st.sr = shift(st.sb); st.mc = r < 10 ? mix(st.sr) : null;
      st.key = rk[r]; s = add(st.mc || st.sr, rk[r]); st.ark = s; trace.push(st);
    }
    return {out: s, outHex: s.map(hex2).join(''), trace, rk};
  }
  const isub = s => s.map(b => INV[b]);
  const ishift = s => { const o = s.slice(); for(let r = 1; r < 4; r++) for(let c = 0; c < 4; c++) o[r + 4 * ((c + r) % 4)] = s[r + 4 * c]; return o; };
  const imix = s => { const o = s.slice(); for(let c = 0; c < 4; c++){ const a = s.slice(4 * c, 4 * c + 4);
      o[4*c]   = gmul(a[0],14) ^ gmul(a[1],11) ^ gmul(a[2],13) ^ gmul(a[3],9);
      o[4*c+1] = gmul(a[0],9)  ^ gmul(a[1],14) ^ gmul(a[2],11) ^ gmul(a[3],13);
      o[4*c+2] = gmul(a[0],13) ^ gmul(a[1],9)  ^ gmul(a[2],14) ^ gmul(a[3],11);
      o[4*c+3] = gmul(a[0],11) ^ gmul(a[1],13) ^ gmul(a[2],9)  ^ gmul(a[3],14); } return o; };
  function decrypt(ctHex, keyHex){
    const rk = expand(parse(keyHex)); let s = add(parse(ctHex), rk[10]); const trace = [{r: 10, ark: s, key: rk[10]}];
    for(let r = 9; r >= 0; r--){
      const st = {r, start: s}; st.isr = ishift(s); st.isb = isub(st.isr); st.key = rk[r];
      st.ark = add(st.isb, rk[r]); st.imc = r > 0 ? imix(st.ark) : null; s = st.imc || st.ark; trace.push(st);
    }
    return {out: s, outHex: s.map(hex2).join(''), trace};
  }
  return {SBOX, INV, gmul, parse, hex2, sub, shift, mix, add, expand, encrypt, isub, ishift, imix, decrypt};
})();

/* ---------------- chapter 5 labs (AES) ---------------- */
function aesGrid(b, hl){
  let h = '<table dir="ltr" class="ltr-table" style="width:auto;display:inline-table;margin:4px">';
  for(let r = 0; r < 4; r++){ h += '<tr>'; for(let c = 0; c < 4; c++){ const i = r + 4 * c; h += '<td class="num"' + (hl && hl[r] ? ' style="background:' + hl[r] + '"' : '') + '>' + AES.hex2(b[i]) + '</td>'; } h += '</tr>'; }
  return h + '</table>';
}
function aesSboxRun(inv){
  try{
    const v = $('asb-x').value.trim().replace(/^0x/i, '').toLowerCase();
    if(!/^[0-9a-f]{1,2}$/.test(v)) throw new Error('הכנס בית אחד ב־hex, למשל 32');
    const x = parseInt(v, 16), T = inv ? AES.INV : AES.SBOX, y = T[x], r = x >> 4, c = x & 15;
    let h = '<div class="out rtl">' + (inv ? 'S-box הפוכה' : 'S-box') + ': שורה <span class="ltr">' + r.toString(16) + '</span> (הספרה הראשונה), עמודה <span class="ltr">' + c.toString(16) + '</span> (הספרה השנייה) ← <b class="ltr">' + (inv ? 'InvSubBytes' : 'SubBytes') + '(0x' + AES.hex2(x) + ') = 0x' + AES.hex2(y) + '</b>' + (inv ? '' : ' · בדיקה: <span class="ltr">InvSubBytes(0x' + AES.hex2(y) + ') = 0x' + AES.hex2(AES.INV[y]) + '</span>') + '</div>';
    h += '<div class="tbl-wrap"><table dir="ltr" class="ltr-table" style="font-size:12.5px"><tr><th></th>' + [...Array(16).keys()].map(k => '<th class="num">' + k.toString(16) + '</th>').join('') + '</tr>';
    for(let i = 0; i < 16; i++){ h += '<tr><th class="num">' + i.toString(16) + '</th>'; for(let j = 0; j < 16; j++){ const st = i === r && j === c ? ' style="background:#f2b84b;font-weight:800"' : (i === r || j === c ? ' style="background:#fff8e7"' : ''); h += '<td class="num"' + st + '>' + AES.hex2(T[16 * i + j]) + '</td>'; } h += '</tr>'; }
    $('asb-out').innerHTML = h + '</table></div>';
  } catch(e){ fail('asb-out', e); }
}
function shiftRowsRun(){
  try{
    const s = AES.parse($('sr-x').value), o = AES.shift(s), col = ['#fff', '#eef4ff', '#edf8f0', '#fff3cf'];
    $('sr-out').innerHTML = '<div style="direction:ltr;text-align:center">' + aesGrid(s, col) + ' <b style="font-size:20px;vertical-align:middle">→</b> ' + aesGrid(o, col) + '</div><div class="out rtl">כל שורה (בצבע משלה) זזה מעגלית שמאלה: שורה 0 ב־0, שורה 1 ב־1, שורה 2 ב־2, שורה 3 ב־3.</div>';
  } catch(e){ fail('sr-out', e); }
}
function aesRun(){
  try{
    const r = AES.encrypt($('aes-x').value, $('aes-k').value), H = b => b.map(AES.hex2).join('');
    const rows = r.trace.map(t => t.r === 0 ? [0, '—', '—', '—', H(t.key), H(t.ark)] : [t.r, H(t.sb), H(t.sr), t.mc ? H(t.mc) : '(skipped)', H(t.key), H(t.ark)]);
    let h = table(['round', 'SubBytes', 'ShiftRows', 'MixColumns', 'round key', 'after AddRoundKey'], rows, true).replace('<table>', '<table class="hexw">');
    h += '<div class="out">ciphertext = <b>' + r.outHex + '</b></div>';
    const last = r.trace[1];
    h += '<div class="out rtl">ה־State אחרי כל שלב בסבב 1 (עמודה אחרי עמודה):</div><div style="direction:ltr;text-align:center">' + aesGrid(last.start) + ' → SB ' + aesGrid(last.sb) + ' → SR ' + aesGrid(last.sr) + ' → MC ' + aesGrid(last.mc) + ' → ARK ' + aesGrid(last.ark) + '</div>';
    $('aes-out').innerHTML = h;
  } catch(e){ fail('aes-out', e); }
}
function aesAvalancheRun(){
  try{
    const x = $('aav-x').value, k = $('aav-k').value, b = +$('aav-b').value;
    if(!(b >= 1 && b <= 128)) throw new Error('ביט בין 1 ל־128');
    const p = AES.parse(x); p[(b - 1) >> 3] ^= 0x80 >> ((b - 1) & 7);
    const a = AES.encrypt(x, k), c = AES.encrypt(p.map(AES.hex2).join(''), k);
    const pc = (u, v) => u.reduce((n, w, i) => n + ((w ^ v[i]).toString(2).split('1').length - 1), 0);
    const per = a.trace.map((t, i) => pc(t.ark, c.trace[i].ark));
    let h = '<div class="out">y  = ' + a.outHex + '\ny\' = ' + c.outHex + '</div>';
    h += table(['after round'].concat(per.map((_, i) => i)), [['bits different (of 128)'].concat(per)]);
    h += '<div class="out rtl">בפלט השתנו <b>' + per[10] + ' מתוך 128</b> ביטים. המטרה: בערך חצי (64).</div>';
    $('aav-out').innerHTML = h;
  } catch(e){ fail('aav-out', e); }
}
function aesDecRun(){
  try{
    const r = AES.decrypt($('aesd-x').value, $('aesd-k').value), H = b => b.map(AES.hex2).join('');
    const rows = r.trace.map(t => t.r === 10 ? ['start', '—', '—', 'K10: ' + H(t.key), H(t.ark), '—'] : [t.r === 0 ? 'last (undo round 1)' : 'undo round ' + (t.r + 1), H(t.isr), H(t.isb), 'K' + t.r + ': ' + H(t.key), H(t.ark), t.imc ? H(t.imc) : '(none)']);
    let h = table(['step', 'InvShiftRows', 'InvSubBytes', 'round key', 'after AddRoundKey', 'InvMixColumns'], rows, true).replace('<table>', '<table class="hexw">');
    h += '<div class="out">plaintext = <b>' + r.outHex + '</b></div>';
    $('aesd-out').innerHTML = h;
  } catch(e){ fail('aesd-out', e); }
}
/* ---------------- chapter 6 labs (signatures) ---------------- */
function sigKeys(){
  const p = big('sg-p'), q = big('sg-q'), e = big('sg-e');
  if(!isPrime(p) || !isPrime(q) || p === q) throw new Error('p ו־q חייבים להיות ראשוניים שונים');
  const n = p * q, ph = (p - 1n) * (q - 1n);
  if(gcd(e, ph) !== 1n) throw new Error('gcd(e, φ(n)) = ' + gcd(e, ph) + ' — בחר e אחר');
  return {n, ph, e, d: powmodInv(e, ph)};
}
function powmodInv(a, m){ const rows = eeaRows(m, a); return mod(rows[rows.length - 2][4], m); }
function sigRun(){
  try{
    const K = sigKeys(), m = big('sg-m');
    if(m < 0n || m >= K.n) throw new Error('m חייב להיות בין 0 ל־n−1 = ' + (K.n - 1n));
    const s = powmod(m, K.d, K.n), v = powmod(s, K.e, K.n);
    $('sg-m2').value = m; $('sg-s2').value = s;
    let h = '<div class="out">n = ' + K.n + ' , φ(n) = ' + K.ph + ' , e = ' + K.e + ' , d = ' + K.d + '\npublic (n, e) = (' + K.n + ', ' + K.e + ')   private (n, d) = (' + K.n + ', ' + K.d + ')</div>';
    h += '<h4>חתימה: <span class="ltr">s = ' + m + '^' + K.d + ' mod ' + K.n + '</span></h4>' + samHtml(m, K.d, K.n);
    h += '<h4>אימות: <span class="ltr">' + s + '^' + K.e + ' mod ' + K.n + '</span></h4>' + samHtml(s, K.e, K.n);
    h += '<p class="' + (v === m ? 'msg-ok' : 'msg-bad') + '">' + (v === m ? '✓ ' + v + ' = m — האימות עבר (1)' : '✗ ' + v + ' ≠ ' + m + ' — האימות נכשל (0)') + '</p>';
    h += '<p style="font-size:14px;color:var(--muted)">עכשיו נסה לשנות את m או את s בשורה השנייה ולחץ "אמת זוג שהתקבל".</p>';
    $('sg-out').innerHTML = h;
  } catch(e){ fail('sg-out', e); }
}
function sigVerifyRun(){
  try{
    const K = sigKeys(), m = big('sg-m2'), s = big('sg-s2'), v = powmod(s, K.e, K.n);
    $('sg-out').innerHTML = '<div class="out">' + s + '^' + K.e + ' mod ' + K.n + ' = ' + v + '\ncompare with m = ' + m + '</div><p class="' + (v === m ? 'msg-ok' : 'msg-bad') + '">' + (v === m ? '✓ שווה — האימות עבר (1)' : '✗ לא שווה — האימות נכשל (0)') + '</p>';
  } catch(e){ fail('sg-out', e); }
}
function forgeRun(){
  try{
    const n = big('fg-n'), e = big('fg-e'), s = mod(big('fg-s'), n), m = powmod(s, e, n);
    let h = '<div class="out rtl">איב לא יודעת את d. היא בוחרת <span class="ltr">s = ' + s + '</span> ומחשבת עם המפתח הציבורי בלבד:</div>' + samHtml(s, e, n);
    h += '<div class="out">Eve sends (m, s) = (' + m + ', ' + s + ')\nBob verifies: ' + s + '^' + e + ' mod ' + n + ' = ' + powmod(s, e, n) + ' = m ✓</div>';
    h += '<p class="msg-bad">⚠️ האימות עבר — זיוף קיומי. אבל איב לא בחרה את m: יצא ' + m + ', מספר "אקראי".</p>';
    $('fg-out').innerHTML = h;
  } catch(e){ fail('fg-out', e); }
}
function padRun(){
  try{
    const n = big('pd-n'), e = big('pd-e'), k = +$('pd-k').value;
    if(!(k >= 1 && k <= 7)) throw new Error('בין 1 ל־7 ביטי ריפוד');
    if(n > 100000n) throw new Error('n קטן (עד 100,000) כדי לנסות את כל ה־s');
    const mask = BigInt((1 << k) - 1), hits = [];
    for(let s = 1n; s < n; s++){ const m = powmod(s, e, n); if((m & mask) === mask) hits.push([s, m]); }
    let h = '<div class="out rtl">ריפוד חוקי = <span class="ltr">' + k + '</span> הביטים האחרונים של m הם 1. מתוך <span class="ltr">' + (n - 1n) + '</span> חתימות אפשריות, רק <b>' + hits.length + '</b> נותנות m עם ריפוד חוקי — בערך <span class="ltr">' + (hits.length / Number(n - 1n)).toFixed(3) + '</span>, וצפוי <span class="ltr">2^−' + k + ' = ' + (1 / (1 << k)).toFixed(3) + '</span>.</div>';
    h += table(['s (forged)', 'm = s^e mod n', 'binary of m'], hits.slice(0, 12).map(x => [x[0], x[1], x[1].toString(2)]));
    $('pd-out').innerHTML = h;
  } catch(e){ fail('pd-out', e); }
}
(function keyQuiz(){
  const box = document.getElementById('keyquiz'); if(!box) return;
  const opts = ['הציבורי של אליס', 'הפרטי של אליס', 'הציבורי של בוב', 'הפרטי של בוב'];
  const Q = [['אליס מצפינה הודעה לבוב', 2], ['בוב מפענח הודעה שאליס הצפינה לו', 3], ['אליס חותמת על הודעה', 1], ['צ׳רלי מאמת חתימה של אליס', 0], ['בוב חותם על תשובה לאליס', 3], ['אליס מצפינה לבוב מפתח AES לשיחה', 2]];
  Q.forEach(q => {
    const d = document.createElement('div'); d.style.margin = '8px 0';
    d.innerHTML = '<p style="margin:4px 0"><b>' + q[0] + '</b> — באיזה מפתח?</p><div class="chips">' + opts.map((o, j) => '<button class="ghost" data-j="' + j + '">' + o + '</button>').join('') + '</div>';
    d.querySelectorAll('button').forEach(b => b.onclick = () => { d.querySelectorAll('button').forEach(x => { const j = +x.dataset.j; x.style.background = j === q[1] ? '#15803d' : (x === b ? '#b91c1c' : '#e7ecf5'); x.style.color = (j === q[1] || x === b) ? '#fff' : '#14213d'; }); });
    box.appendChild(d);
  });
})();
[aesSboxRun, shiftRowsRun, aesRun, aesDecRun, aesAvalancheRun, sigRun, forgeRun, padRun].forEach(f => { try { f(); } catch(e) {} });

/* ====================== chapters 7-8: SHA-256 and its labs ====================== */
const SHA = (() => {
  const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  const W = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  return function sha256(str){
    const msg = new TextEncoder().encode(str), l = msg.length;
    const nb = ((l + 9 + 63) >> 6) << 6, b = new Uint8Array(nb);
    b.set(msg); b[l] = 0x80;
    const bits = l * 8; b[nb - 4] = bits >>> 24; b[nb - 3] = bits >>> 16; b[nb - 2] = bits >>> 8; b[nb - 1] = bits;
    let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
    for(let o = 0; o < nb; o += 64){
      for(let i = 0; i < 16; i++) W[i] = (b[o+4*i] << 24) | (b[o+4*i+1] << 16) | (b[o+4*i+2] << 8) | b[o+4*i+3];
      for(let i = 16; i < 64; i++){
        const s0 = rotr(W[i-15], 7) ^ rotr(W[i-15], 18) ^ (W[i-15] >>> 3), s1 = rotr(W[i-2], 17) ^ rotr(W[i-2], 19) ^ (W[i-2] >>> 10);
        W[i] = (W[i-16] + s0 + W[i-7] + s1) | 0;
      }
      let a=h0,bb=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
      for(let i = 0; i < 64; i++){
        const t1 = (h + (rotr(e,6) ^ rotr(e,11) ^ rotr(e,25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const t2 = ((rotr(a,2) ^ rotr(a,13) ^ rotr(a,22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      h0=(h0+a)|0; h1=(h1+bb)|0; h2=(h2+c)|0; h3=(h3+d)|0; h4=(h4+e)|0; h5=(h5+f)|0; h6=(h6+g)|0; h7=(h7+h)|0;
    }
    return [h0,h1,h2,h3,h4,h5,h6,h7].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  };
})();
const hx = s => '<span class="ltr">' + s + '</span>';
function nums(id){ const v = $(id).value.split(/[\s,]+/).filter(Boolean); if(!v.length || v.some(x => !/^\d+$/.test(x))) throw new Error('הכנס מספרים שלמים מופרדים בפסיק'); return v.map(BigInt); }

/* 7.1 block swap */
function blockSwapRun(){
  try{
    const n = big('bs2-n'), e = big('bs2-e'), d = big('bs2-d'), A = nums('bs2-a'), B = nums('bs2-b');
    if(A.length !== 2 || B.length !== 2) throw new Error('כל הודעה צריכה שני בלוקים, למשל 50, 20');
    [...A, ...B].forEach(x => { if(x >= n) throw new Error('כל בלוק חייב להיות קטן מ־n = ' + n); });
    const sA = A.map(m => powmod(m, d, n)), sB = B.map(m => powmod(m, d, n));
    let h = '<h4>1. אליס חותמת על כל בלוק של הודעה A</h4>';
    A.forEach((m, i) => { h += '<p class="ltr">s' + (i + 1) + ' = ' + m + '^' + d + ' mod ' + n + '</p>' + samHtml(m, d, n); });
    h += '<h4>2. אליס חותמת על כל בלוק של הודעה B</h4>';
    B.forEach((m, i) => { h += '<p class="ltr">s' + (i + 3) + ' = ' + m + '^' + d + ' mod ' + n + '</p>' + samHtml(m, d, n); });
    h += '<div class="out">A = (' + A.join(', ') + ')  signatures (' + sA.join(', ') + ')\nB = (' + B.join(', ') + ')  signatures (' + sB.join(', ') + ')</div>';
    const fm = [A[0], B[1]], fs = [sA[0], sB[1]];
    h += '<h4>3. אוסקר מרכיב הודעה חדשה <span class="ltr">(' + fm.join(', ') + ')</span> עם החתימות <span class="ltr">(' + fs.join(', ') + ')</span>, ובוב מאמת</h4>';
    let ok = true;
    fs.forEach((s, i) => { const v = powmod(s, e, n); ok = ok && v === fm[i]; h += '<p class="ltr">' + s + '^' + e + ' mod ' + n + '</p>' + samHtml(s, e, n); });
    h += '<p class="' + (ok ? 'msg-bad' : 'msg-ok') + '">' + (ok ? '⚠️ שני הבלוקים עברו את האימות — הודעה שאליס מעולם לא חתמה עליה.' : 'האימות נכשל (בדוק שהמפתחות תואמים).') + '</p>';
    $('bs2-out').innerHTML = h;
  } catch(e){ fail('bs2-out', e); }
}

/* 7.2 avalanche */
function hexDiffBits(a, b){ let c = 0; for(let i = 0; i < a.length; i++){ let x = parseInt(a[i], 16) ^ parseInt(b[i], 16); while(x){ c += x & 1; x >>= 1; } } return c; }
function markDiff(a, b){ return [...b].map((ch, i) => ch === a[i] ? ch : '<b style="color:#b91c1c">' + ch + '</b>').join(''); }
function shaRun(){
  const x = $('sh-a').value, y = $('sh-b').value, a = SHA(x), b = SHA(y), d = hexDiffBits(a, b);
  $('sh-out').innerHTML = '<div class="out">SHA256("' + esc(x) + '") =\n' + a + '\n\nSHA256("' + esc(y) + '") =\n' + markDiff(a, b) + '</div>' +
    '<p>ביטים שונים: <b class="ltr">' + d + ' / 256</b> (' + Math.round(d / 2.56) + '%). באדום: ספרות hex שהשתנו. שינוי קטן בקלט משנה בערך חצי מהביטים.</p>';
}

/* 7.6 birthday */
function bdayRun(){
  try{
    const N = Number(big('bd-n')), t = Number(big('bd-t'));
    if(N < 1 || t < 1) throw new Error('הכנס מספרים חיוביים');
    let q = 1; const rows = [];
    for(let i = 0; i < t; i++){ q *= 1 - i / N; if(i < 4 || i >= t - 2) rows.push(['i = ' + i, '(1 − ' + i + '/' + N + ')', q.toFixed(6)]); else if(i === 4) rows.push(['…', '…', '…']); }
    let h = '<p>מכפילים את ההסתברויות שכל ניסיון חדש <strong>לא</strong> פוגע באף אחד מהקודמים:</p>';
    h += '<p class="mathline ltr">P(no collision) = (1 − 0/N)(1 − 1/N)…(1 − (t−1)/N)</p>';
    h += table(['step', 'factor', 'product so far'], rows, true);
    h += '<div class="out">P(no collision) = ' + q.toFixed(4) + '\nP(collision)    = 1 − ' + q.toFixed(4) + ' = ' + (1 - q).toFixed(4) + '</div>';
    h += '<p>להשוואה: כדי למצוא קלט שמתנגש עם ערך <strong>נתון</strong> מראש (second preimage), הסיכוי אחרי t ניסיונות הוא רק <span class="ltr">1 − (1 − 1/N)^t = ' + (1 - Math.pow(1 - 1 / N, t)).toFixed(4) + '</span>.</p>';
    $('bd-out').innerHTML = h;
  } catch(e){ fail('bd-out', e); }
}
function bdayBitsRun(){
  try{
    const n = Number(big('bd-bits'));
    if(n < 1 || n > 1024) throw new Error('הכנס אורך בין 1 ל־1024 ביט');
    const c = Math.sqrt(Math.log(2)) * Math.SQRT2, lg = n / 2 + Math.log2(c);
    $('bd-out').innerHTML = '<p>הנוסחה מהשקף, עבור הסתברות λ = 0.5:</p><p class="mathline ltr">t ≈ 2^((n+1)/2) · sqrt(ln(1/(1−λ)))</p>' +
      '<div class="out">sqrt(ln 2) = 0.8326\nt ≈ 0.8326 · 2^((' + n + '+1)/2) = 1.177 · 2^(' + n + '/2) ≈ 2^' + lg.toFixed(2) + '\n\npreimage (brute force): 2^' + n + '\ncollision:              ≈ 2^' + (n / 2) + '</div>';
  } catch(e){ fail('bd-out', e); }
}

/* 7.9 salt */
function saltRun(){
  const p = $('sl-p').value, a = $('sl-a').value, b = $('sl-b').value, plain = SHA(p), ha = SHA(a + p), hb = SHA(b + p);
  $('sl-out').innerHTML = '<div class="out">no salt  (alice): SHA256("' + esc(p) + '") = ' + plain.slice(0, 16) + '…\nno salt  (bob)  : SHA256("' + esc(p) + '") = ' + plain.slice(0, 16) + '…   ← same row!\n\nwith salt (alice): SHA256("' + esc(a) + '" ‖ "' + esc(p) + '") = ' + ha.slice(0, 16) + '…\nwith salt (bob)  : SHA256("' + esc(b) + '" ‖ "' + esc(p) + '") = ' + hb.slice(0, 16) + '…</div>' +
    '<p class="' + (ha === hb ? 'msg-bad' : 'msg-ok') + '">' + (ha === hb ? 'אותו Salt ← אותה שורה. כך מזהים משתמשים עם אותה סיסמה.' : 'אותה סיסמה, Salt שונה ← שורות שונות ב־DB.') + '</p>';
}
function saltRandom(){
  const r = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), x => x.toString(16).padStart(2, '0')).join('');
  $('sl-a').value = r(); $('sl-b').value = r(); saltRun();
}

/* 8.4 transaction: inputs, outputs, fee */
function txRun(){
  try{
    const parse = id => $(id).value.split(/[\s,]+/).filter(Boolean).map(x => { if(!/^\d+(\.\d+)?$/.test(x)) throw new Error('"' + x + '" אינו סכום'); return Math.round(parseFloat(x) * 1e8); });
    const ins = parse('tx-in'), outs = parse('tx-outs');
    if(!ins.length || !outs.length) throw new Error('צריך לפחות קלט אחד ופלט אחד');
    const f = s => (s / 1e8).toFixed(8).replace(/\.?0+$/, ''), si = ins.reduce((a, b) => a + b, 0), so = outs.reduce((a, b) => a + b, 0);
    let h = '<div class="out">inputs  = ' + ins.map(f).join(' + ') + ' = ' + f(si) + ' BTC\noutputs = ' + outs.map(f).join(' + ') + ' = ' + f(so) + ' BTC\nfee     = inputs − outputs = ' + f(si) + ' − ' + f(so) + ' = ' + f(si - so) + ' BTC</div>';
    if(so > si) h += '<p class="msg-bad">✗ סכום הפלטים גדול מסכום הקלטים — כל צומת זורק את הטרנזקציה (בדיקה 3).</p>';
    else if(so === si) h += '<p class="msg-bad">עמלה 0: הטרנזקציה חוקית, אבל לכורה אין סיבה להכניס אותה לבלוק. ייתכן שלא תיכנס לעולם.</p>';
    else h += '<p class="msg-ok">✓ חוקית. ' + f(si - so) + ' BTC הולכים לכורה כעמלה. כל הקלט "נצרך" — אין "חצי UTXO".</p>';
    $('tx-out').innerHTML = h;
  } catch(e){ fail('tx-out', e); }
}

/* 8.7 Merkle tree */
const s8 = x => x.slice(0, 8);
function merkleLevels(leaves){
  const lv = [leaves.map(SHA)];
  while(lv[lv.length - 1].length > 1){
    const p = lv[lv.length - 1], nx = [];
    for(let i = 0; i < p.length; i += 2) nx.push(SHA(p[i] + (p[i + 1] !== undefined ? p[i + 1] : p[i])));
    lv.push(nx);
  }
  return lv;
}
function merkleRun(){
  try{
    const txs = $('mk-tx').value.split('\n').map(x => x.trim()).filter(Boolean), k = Number(big('mk-k'));
    if(txs.length < 2 || txs.length > 16) throw new Error('הכנס בין 2 ל־16 טרנזקציות, אחת בכל שורה');
    if(k < 1 || k > txs.length) throw new Error('מספר הטרנזקציה להוכחה חייב להיות בין 1 ל־' + txs.length);
    const lv = merkleLevels(txs), root = lv[lv.length - 1][0];
    let h = '<p>העץ המלא (8 ספרות hex ראשונות של כל Hash). צומת פנימי = SHA-256 של שרשור שני הילדים:</p><div class="out">';
    lv.forEach((row, i) => { h += (i === 0 ? 'leaves ' : i === lv.length - 1 ? 'root   ' : 'level ' + i + ' ') + ': ' + row.map(s8).join('  ') + '\n'; });
    h += '</div>';
    let idx = k - 1, cur = lv[0][idx], steps = '', proof = [];
    for(let i = 0; i < lv.length - 1; i++){
      const sib = idx % 2 ? idx - 1 : (idx + 1 < lv[i].length ? idx + 1 : idx), sv = lv[i][sib];
      proof.push(s8(sv));
      const nxt = idx % 2 ? SHA(sv + cur) : SHA(cur + sv);
      steps += (idx % 2 ? 'SHA256(' + s8(sv) + ' ‖ ' + s8(cur) + ')' : 'SHA256(' + s8(cur) + ' ‖ ' + s8(sv) + ')') + ' = ' + s8(nxt) + '\n';
      cur = nxt; idx = idx >> 1;
    }
    h += '<h4>הוכחה שטרנזקציה ' + k + ' ("' + esc(txs[k - 1]) + '") בבלוק</h4><p>הצומת הקל מקבל רק <b>' + proof.length + '</b> ערכים: <span class="ltr">' + proof.join(', ') + '</span>, ומחשב בעצמו:</p>';
    h += '<div class="out">H(tx' + k + ') = ' + s8(lv[0][k - 1]) + '\n' + steps + '</div>';
    h += '<p class="' + (cur === root ? 'msg-ok' : 'msg-bad') + '">' + (cur === root ? '✓ יצא בדיוק השורש שבכותרת הבלוק (' + s8(root) + ').' : '✗ לא יצא השורש') + ' מספר הערכים: <span class="ltr">⌈log2(' + txs.length + ')⌉ = ' + proof.length + '</span>, במקום כל ' + txs.length + ' הטרנזקציות.</p>';
    h += '<p style="font-size:14px;color:var(--muted)">נסו לשנות תו אחד באחת הטרנזקציות ולחשב שוב: השורש משתנה לגמרי.</p>';
    $('mk-out').innerHTML = h;
  } catch(e){ fail('mk-out', e); }
}

/* 8.8 proof of work */
function powRun(){
  try{
    const data = $('pw-data').value, k = Number(big('pw-k'));
    if(k < 1 || k > 5) throw new Error('בחר בין 1 ל־5 אפסים (6 כבר לוקח הרבה זמן בדפדפן)');
    const pre = '0'.repeat(k), t0 = performance.now(), first = [];
    let n = 0, hsh;
    for(;; n++){ hsh = SHA(data + '|' + n); if(n < 5) first.push(['' + n, s8(hsh) + '…', hsh.startsWith(pre) ? '✓' : '✗']); if(hsh.startsWith(pre)) break; if(n > 5e6) throw new Error('יותר מ־5 מיליון ניסיונות — עצרנו'); }
    const ms = performance.now() - t0, exp = Math.pow(16, k);
    let h = '<p>מנסים nonce = 0, 1, 2, … עד שה־Hash מתחיל ב־' + k + ' אפסים (hex). חמשת הניסיונות הראשונים:</p>' + table(['nonce', 'SHA256("' + esc(data) + '|nonce")', 'ok?'], first);
    h += '<div class="out">found: nonce = ' + n + '\nSHA256("' + esc(data) + '|' + n + '") = ' + hsh + '\n\ntries: ' + (n + 1) + '   expected on average: 16^' + k + ' = ' + exp + '   time: ' + Math.round(ms) + ' ms</div>';
    h += '<p>כל ספרת hex היא 0 בהסתברות 1/16, ולכן בממוצע צריך <span class="ltr">16^' + k + '</span> ניסיונות. בפועל המספר מתפזר מאוד (התפלגות גיאומטרית): אצל המרצה, עם 2 אפסים, זה לקח 946 ניסיונות במקום 256. נסו טקסט אחר וראו.</p>';
    $('pw-out').innerHTML = h;
  } catch(e){ fail('pw-out', e); }
}

/* 8.9 difficulty */
function diffRun(){
  try{
    const days = parseFloat($('df-days').value);
    if(!(days > 0)) throw new Error('הכנס מספר ימים חיובי');
    const r = days / 14;
    let h = '<div class="out">expected time for 2016 blocks = 2016 × 10 min = 20160 min = 14 days\nactual time                    = ' + days + ' days\n\nnew_target = old_target × (' + days + ' / 14) = ' + r.toFixed(3) + ' × old_target</div>';
    h += r < 1 ? '<p class="msg-ok">הבלוקים נכרו מהר מדי ← target קטן יותר ← <b>קשה יותר</b>: בממוצע פי ' + (1 / r).toFixed(2) + ' יותר ניסיונות לבלוק.</p>'
      : r > 1 ? '<p class="msg-ok">הבלוקים נכרו לאט מדי ← target גדול יותר ← <b>קל יותר</b>: בממוצע פי ' + r.toFixed(2) + ' פחות ניסיונות לבלוק.</p>'
      : '<p class="msg-ok">בדיוק בזמן — הקושי לא משתנה.</p>';
    if(r > 4 || r < 0.25) h += '<p style="font-size:14px;color:var(--muted)">העשרה (לא נאמר בכיתה): בפרוטוקול האמיתי השינוי מוגבל לפי 4 לכל היותר בכל כיוון.</p>';
    $('df-out').innerHTML = h;
  } catch(e){ fail('df-out', e); }
}

/* 8.13 pool payout by shares */
function poolRun(){
  try{
    const sh = $('pl-sh').value.split(/[\s,]+/).filter(Boolean).map(x => { if(!/^\d+$/.test(x)) throw new Error('מספר Shares חייב להיות שלם'); return +x; });
    const R = parseFloat($('pl-r').value), F = parseFloat($('pl-f').value);
    if(!sh.length || !(R > 0) || !(F >= 0 && F < 100)) throw new Error('בדוק את הקלט');
    const tot = sh.reduce((a, b) => a + b, 0);
    if(!tot) throw new Error('צריך לפחות Share אחד');
    const fee = R * F / 100, rest = R - fee, f = x => x.toFixed(8).replace(/\.?0+$/, '');
    let h = '<div class="out">total shares = ' + sh.join(' + ') + ' = ' + tot + '\nmanager fee  = ' + R + ' × ' + F + '% = ' + f(fee) + ' BTC\nto split     = ' + R + ' − ' + f(fee) + ' = ' + f(rest) + ' BTC</div>';
    h += table(['כורה', 'Shares', 'חלק', 'תשלום (BTC)'], sh.map((s, i) => ['' + (i + 1), '' + s, s + '/' + tot + ' = ' + (100 * s / tot).toFixed(1) + '%', f(rest * s / tot)]));
    h += '<p>כל כורה מקבל לפי חלקו ב־Shares, בלי קשר לשאלה מי מצא את ה־Nonce המנצח.</p>';
    $('pl-out').innerHTML = h;
  } catch(e){ fail('pl-out', e); }
}

/* 9.4 gas */
function gasRun(){
  try{
    const g = Number(big('gs-g')), c = Number(big('gs-c')), p = parseFloat($('gs-p').value);
    if(!(g > 0 && c > 0 && p > 0)) throw new Error('הכנס מספרים חיוביים');
    const used = Math.min(g, c), fmt = x => x.toPrecision(3);
    let h = '<div class="out">gas given  = ' + g + '\ngas needed = ' + c + '\ngas used   = min(' + g + ', ' + c + ') = ' + used + '\ncost       = ' + used + ' × ' + $('gs-p').value + ' = ' + fmt(used * p) + ' ETH</div>';
    h += g >= c ? '<p class="msg-ok">✓ הפונקציה רצה עד הסוף, והמצב של החוזה מתעדכן. ה־Gas שלא נוצל (' + (g - c) + ') חוזר.</p>'
      : '<p class="msg-bad">✗ ה־Gas נגמר אחרי ' + g + ' יחידות: ההרצה נעצרת, כל השינויים במצב מבוטלים — ו־' + fmt(g * p) + ' ETH משולמים בכל זאת.</p>';
    $('gs-out').innerHTML = h;
  } catch(e){ fail('gs-out', e); }
}

/* 1.4 affine cipher */
function affineRun(){
  try{
    const txt = $('af-in').value.toUpperCase().replace(/[^A-Z]/g, ''), a = parseInt($('af-a').value, 10), b = parseInt($('af-b').value, 10);
    if(!txt) throw new Error('הכנס טקסט באותיות לועזיות');
    if(!(a > 0 && a < 26) || !(b >= 0 && b < 26)) throw new Error('a בין 1 ל־25, b בין 0 ל־25');
    const g = (x, y) => y ? g(y, x % y) : x;
    if(g(a, 26) !== 1) throw new Error('gcd(' + a + ', 26) = ' + g(a, 26) + ' ≠ 1 — אין ל־a הופכי מודולו 26, ואי אפשר לפענח. נסה a אי־זוגי שאינו 13.');
    let ai = 1; while((a * ai) % 26 !== 1) ai++;
    const L = c => c.charCodeAt(0) - 65, C = n => String.fromCharCode(65 + n);
    const rows = [...txt].map(ch => { const x = L(ch), y = (a * x + b) % 26; return [ch + ' = ' + x, '(' + a + '·' + x + ' + ' + b + ') mod 26 = ' + (a * x + b) + ' mod 26 = ' + y, C(y)]; });
    const enc = [...txt].map(ch => C((a * L(ch) + b) % 26)).join('');
    let h = '<p>הצפנה: <span class="ltr">E(x) = (a·x + b) mod 26</span></p>' + table(['אות', 'חישוב', 'מוצפן'], rows, true);
    h += '<p>פענוח: צריך את ההופכי של a מודולו 26:</p><div class="out">' + a + ' · ' + ai + ' = ' + (a * ai) + ' = ' + Math.floor(a * ai / 26) + '·26 + 1   →   a⁻¹ = ' + ai + '\nD(y) = a⁻¹ · (y − b) mod 26 = ' + ai + ' · (y − ' + b + ') mod 26</div>';
    const drows = [...enc].map(ch => { const y = L(ch), d = (((y - b) % 26 + 26) * ai) % 26; return [ch + ' = ' + y, ai + '·(' + y + ' − ' + b + ') mod 26 = ' + d, C(d)]; });
    h += table(['מוצפן', 'חישוב', 'מקור'], drows, true);
    h += '<div class="out">' + txt + '  →  ' + enc + '  →  ' + drows.map(r => r[2]).join('') + '</div>';
    $('af-out').innerHTML = h;
  } catch(e){ fail('af-out', e); }
}

/* 1.8 timing attack (simulation) */
let TM_SECRET = null, TM_LEN = 6;
function timingNew(){ TM_SECRET = Array.from({length: TM_LEN}, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join(''); $('tm-out').innerHTML = '<p>נבחרה סיסמה חדשה בת ' + TM_LEN + ' אותיות גדולות (A–Z). היא סודית.</p>'; }
function tmCheck(g){ let t = 0; for(let i = 0; i < TM_LEN; i++){ t++; if(g[i] !== TM_SECRET[i]) return {ok: false, t}; } return {ok: g.length === TM_LEN, t}; }
function timingGuess(){
  if(!TM_SECRET) timingNew();
  const g = $('tm-g').value.toUpperCase().replace(/[^A-Z]/g, '').padEnd(TM_LEN, 'A').slice(0, TM_LEN), r = tmCheck(g);
  $('tm-out').innerHTML = '<div class="out">guess  = ' + g + '\nresult = ' + (r.ok ? 'correct ✓' : 'wrong') + '\n"time" = ' + r.t + ' characters checked</div>' +
    (r.ok ? '<p class="msg-ok">ניחשת!</p>' : '<p>הזמן מסגיר: ההשוואה עצרה בתו ' + r.t + ', ולכן <strong>' + (r.t - 1) + '</strong> התווים הראשונים בניחוש נכונים.</p>');
}
function timingAttack(){
  if(!TM_SECRET) timingNew();
  let known = '', tries = 0; const rows = [];
  for(let i = 0; i < TM_LEN; i++){
    let found = null, n = 0;
    for(let c = 0; c < 26; c++){
      const ch = String.fromCharCode(65 + c), g = (known + ch).padEnd(TM_LEN, 'A'), r = tmCheck(g); n++; tries++;
      if(r.ok || r.t > i + 1){ found = ch; break; }
    }
    if(!found) found = 'Z';
    known += found; rows.push(['' + (i + 1), n + ' ניסיונות', found, known]);
  }
  const brute = Math.pow(26, TM_LEN);
  $('tm-out').innerHTML = '<p>לכל מיקום מנסים A, B, C… עד שה"זמן" גדל — סימן שהתו נכון והבדיקה המשיכה לתו הבא:</p>' + table(['מיקום', 'כמה ניסו', 'התו', 'ידוע עד עכשיו'], rows) +
    '<div class="out">secret found: ' + known + (known === TM_SECRET ? ' ✓' : '') + '\ntiming attack: ' + tries + ' guesses   (at most 26 · ' + TM_LEN + ' = ' + (26 * TM_LEN) + ')\nbrute force:   up to 26^' + TM_LEN + ' = ' + brute.toLocaleString('en-US') + ' guesses</div>';
}

/* ====================== chapter 10: certificates, TLS, secret sharing ====================== */
/* 10.3 certificate chain with real (tiny) RSA signatures */
function pkiRun(){
  const sc = $('pk-s').value, E = 17n;
  const root = {name: 'Root CA', n: 3233n, d: 2753n}, inter = {name: 'Intermediate CA', n: 2773n, d: 157n}, eve = {name: 'Eve CA', n: 3127n, d: powmodInv(17n, 3016n)};
  const H = (c, n) => BigInt('0x' + SHA(c.subject + '|' + c.pub + '|' + c.exp).slice(0, 12)) % n;
  const issue = (ca, subject, pub, exp) => { const c = {subject, pub, exp, issuer: ca.name, n: ca.n}; c.sig = powmod(H(c, ca.n), ca.d, ca.n); return c; };
  const today = '2026-12-27', want = sc === 'typo' ? 'g00gle.com' : 'google.com';
  const ci = issue(root, inter.name, inter.n, '2030-01-01');
  let leaf = issue(inter, 'google.com', 8633n, '2027-03-01'), chain;
  if(sc === 'swap') leaf.pub = 9991n;
  if(sc === 'name') leaf = issue(inter, 'example.com', 7663n, '2027-03-01');
  if(sc === 'old') leaf = issue(inter, 'google.com', 8633n, '2026-11-30');
  if(sc === 'typo') leaf = issue(inter, 'g00gle.com', 9991n, '2027-03-01');
  if(sc === 'selfca'){ leaf = issue(eve, 'google.com', 9991n, '2027-03-01'); chain = [leaf]; } else chain = [leaf, ci];
  const mark = b => b ? '<span class="msg-ok">✓</span>' : '<span class="msg-bad">✗</span>';
  let h = '<p>המשתמש הקליד <span class="ltr">' + want + '</span>. השרת שלח:</p>' + table(['certificate for', 'public key', 'valid until', 'signed by', 'signature'], chain.map(c => [c.subject, 'n = ' + c.pub, c.exp, c.issuer, '' + c.sig]));
  let good = true; const step = (t, b, d) => { h += '<p>' + mark(b) + ' <strong>' + t + '</strong> ' + d + '</p>'; good = good && b; };
  chain.forEach(c => {
    const hv = H(c, c.n), v = powmod(c.sig, E, c.n), ok = hv === v;
    step('חתימה על התעודה של <bdi dir="ltr">' + c.subject + '</bdi>:', ok, 'מאמתים עם המפתח הציבורי של <bdi dir="ltr">' + c.issuer + '</bdi>.');
    h += '<div class="out">Hash(certificate) mod ' + c.n + ' = ' + hv + '\ns^e mod n = ' + c.sig + '^17 mod ' + c.n + ' = ' + v + (ok ? '   equal' : '   NOT equal') + '</div>';
  });
  const top = chain[chain.length - 1].issuer;
  step('השורש מוכר לדפדפן:', top === 'Root CA', top === 'Root CA' ? 'השרשרת מסתיימת ב-<bdi dir="ltr">Root CA</bdi>, שנמצא ברשימה.' : 'השרשרת מסתיימת ב-<bdi dir="ltr">Eve CA</bdi>, שלא נמצא ברשימה. החתימה עצמה תקינה, אבל אין סיבה לסמוך על מי שחתם.');
  step('השם מתאים:', leaf.subject === want, 'בתעודה <span class="ltr">' + leaf.subject + '</span>, הוקלד <span class="ltr">' + want + '</span>.');
  step('בתוקף:', leaf.exp >= today, 'עד <span class="ltr">' + leaf.exp + '</span>, והיום <span class="ltr">' + today + '</span>.');
  h += good ? (sc === 'typo' ? '<p class="msg-bad">כל הבדיקות עברו, ובכל זאת זה האתר של איב. התעודה מאשרת שזה g00gle.com, וזה נכון. רק קריאה של הכתובת מצילה כאן.</p>' : '<p class="msg-ok">הדפדפן מקבל את המפתח הציבורי של האתר.</p>') : '<p class="msg-bad">הדפדפן מציג אזהרה ועוצר.</p>';
  $('pk-out').innerHTML = h;
}

/* 10.9 forward secrecy */
function fsRun(){
  try{
    const n = 3233n, e = 17n, d = 2753n, p = 467n, g = 2n, K = big('fs-k'), a = big('fs-a'), b = big('fs-b');
    if(K < 2n || K >= n) throw new Error('K צריך להיות בין 2 ל-3232');
    if(a < 1n || b < 1n || a > 465n || b > 465n) throw new Error('a ו-b צריכים להיות בין 1 ל-465');
    const C = powmod(K, e, n), A = powmod(g, a, p), B = powmod(g, b, p), S = powmod(B, a, p);
    let h = '<h4>שיטה 1: שליחת המפתח מוצפן ב-<bdi dir="ltr">RSA</bdi></h4><div class="out">recorded on the wire:  C = K^e mod n = ' + K + '^17 mod 3233 = ' + C + '\n\nlater Eve steals d = 2753:\nK = C^d mod n = ' + C + '^2753 mod 3233 = ' + powmod(C, d, n) + '</div>';
    h += '<p class="msg-bad">איב קיבלה את מפתח השיחה, וקוראת את כל ההקלטה.</p>';
    h += '<h4>שיטה 2: <bdi dir="ltr">Diffie-Hellman</bdi> זמני</h4><div class="out">recorded on the wire:  A = g^a mod p = 2^' + a + ' mod 467 = ' + A + '\n                       B = g^b mod p = 2^' + b + ' mod 467 = ' + B + '\n                       signature of the server on the transcript\n\nclient: K = B^a mod p = ' + B + '^' + a + ' mod 467 = ' + S + '\nserver: K = A^b mod p = ' + A + '^' + b + ' mod 467 = ' + powmod(A, b, p) + '\n\nlater Eve steals d = 2753:\nd can only create signatures. It does not appear in A, B or K.</div>';
    h += '<p class="msg-ok">כדי לקבל את K איב צריכה את a או את b, והם נמחקו. נשאר לה לפתור לוג דיסקרטי, וזה לא מעשי בגדלים אמיתיים (כאן p קטן רק לצורך ההדגמה).</p>';
    $('fs-out').innerHTML = h;
  } catch(e){ fail('fs-out', e); }
}

/* 10.15 Shamir secret sharing */
function shamirRead(){
  const s = big('shm-s'), t = Number(big('shm-t')), n = Number(big('shm-n')), p = big('shm-p');
  if(p < 2n || p > 1000003n || !isPrime(p)) throw new Error('p חייב להיות ראשוני (עד 1000003)');
  if(s < 0n || s >= p) throw new Error('הסוד חייב להיות בין 0 ל-' + (p - 1n));
  if(n < 2 || n > 20 || BigInt(n) >= p) throw new Error('n צריך להיות בין 2 ל-20, וקטן מ-p');
  if(t < 2 || t > n) throw new Error('הסף צריך להיות בין 2 ל-n');
  return {s, t, n, p};
}
function shamirRand(){
  try{ const {t, p} = shamirRead(); $('shm-c').value = Array.from({length: t - 1}, () => '' + (1n + BigInt(crypto.getRandomValues(new Uint32Array(1))[0]) % (p - 1n))).join(', '); shamirRun(); } catch(e){ fail('shm-out', e); }
}
function lagrange0(pts, p){ return pts.map(([xi]) => { let num = 1n, den = 1n; pts.forEach(([xj]) => { if(xj !== xi){ num = mod(num * -xj, p); den = mod(den * (xi - xj), p); } }); const inv = powmodInv(den, p); return {num, den, inv, l: mod(num * inv, p)}; }); }
function shamirRun(){
  try{
    const {s, t, n, p} = shamirRead(), c = nums('shm-c').map(x => mod(x, p)), w = [...new Set(nums('shm-w'))];
    if(c.length !== t - 1) throw new Error('עבור סף ' + t + ' צריך בדיוק ' + (t - 1) + ' מקדמים אקראיים (לפי הסדר: של x, של x², …)');
    if(!w.length || w.some(x => x < 1n || x > BigInt(n))) throw new Error('מספרי האנשים צריכים להיות בין 1 ל-' + n);
    const co = [s, ...c], f = x => co.reduceRight((acc, k) => mod(acc * x + k, p), 0n);
    const poly = co.map((k, i) => i === 0 ? '' + k : k + '·x' + (i > 1 ? '^' + i : '')).join(' + ');
    let h = '<p><strong>חלוקה:</strong> סף ' + t + ', ולכן פולינום ממעלה ' + (t - 1) + ':</p><div class="out">f(x) = ' + poly + '   (mod ' + p + ')\nsecret = f(0) = ' + s + '</div>';
    const all = Array.from({length: n}, (_, i) => BigInt(i + 1));
    h += table(['person x', 'share f(x)'], all.map(x => ['' + x, '' + f(x)]));
    if(w.length >= t){
      const pts = w.slice(0, t).map(x => [x, f(x)]), L = lagrange0(pts, p); let sum = 0n;
      h += '<p><strong>שחזור:</strong> נפגשו ' + w.length + ' אנשים, וזה מספיק. לוקחים ' + t + ' נקודות, ומחשבים את f(0) בנוסחת לגראנז׳:</p>';
      h += table(['share (xᵢ, yᵢ)', 'Π(0 − xⱼ)', 'Π(xᵢ − xⱼ)', 'inverse', 'Lᵢ', 'yᵢ · Lᵢ'], pts.map(([x, y], i) => { const r = mod(y * L[i].l, p); sum += r; return ['(' + x + ', ' + y + ')', '' + L[i].num, '' + L[i].den, '' + L[i].inv, '' + L[i].l, '' + r]; }));
      const parts = pts.map(([, y], i) => mod(y * L[i].l, p));
      h += '<div class="out">f(0) = ' + parts.join(' + ') + ' = ' + sum + ' ≡ ' + mod(sum, p) + '   (mod ' + p + ')</div><p class="msg-ok">הסוד שוחזר: ' + mod(sum, p) + '</p>';
    } else {
      const pts = w.map(x => [x, f(x)]), rows = [];
      const extra = all.concat([BigInt(n) + 1n]).filter(x => !w.includes(x)).slice(0, t - 1 - w.length);
      const lim = p < 6n ? p : 6n;
      for(let cand = 0n; cand < lim; cand++){
        const q = [[0n, cand], ...pts, ...extra.map(x => [x, f(x)])];
        rows.push(['' + cand, interp(q, p).map((k, i) => i === 0 ? '' + k : k + '·x' + (i > 1 ? '^' + i : '')).join(' + ')]);
      }
      h += '<p><strong>שחזור:</strong> נפגשו רק ' + w.length + ', פחות מהסף. לכל סוד שננחש יש פולינום שעובר בדיוק דרך הנקודות שלהם:</p>' + table(['guess for the secret', 'a polynomial that fits'], rows);
      h += '<p class="msg-bad">אותו דבר נכון לכל ' + p + ' הערכים האפשריים. הנקודות שבידם לא מעדיפות אף סוד, ולכן הם לא למדו כלום.</p>';
    }
    $('shm-out').innerHTML = h;
  } catch(e){ fail('shm-out', e); }
}
/* coefficients (low to high) of the polynomial through the given points */
function interp(pts, p){
  const res = pts.map(() => 0n);
  pts.forEach(([xi, yi]) => {
    let poly = [1n], den = 1n;
    pts.forEach(([xj]) => { if(xj === xi) return; const nx = Array(poly.length + 1).fill(0n); poly.forEach((k, i) => { nx[i] = mod(nx[i] - k * xj, p); nx[i + 1] = mod(nx[i + 1] + k, p); }); poly = nx; den = mod(den * (xi - xj), p); });
    const m = mod(yi * powmodInv(den, p), p);
    poly.forEach((k, i) => { res[i] = mod(res[i] + k * m, p); });
  });
  return res;
}

/* old links: an anchor that moved to another page (after chapters were split) */
(function(){var M={"home": "index.html", "ch0": "ch0.html", "bits": "ch0.html", "primes": "ch0.html", "notation": "ch0.html", "security-bits": "ch0.html", "ch1": "ch1.html", "ar": "ch1.html", "kerckhoffs": "ch1.html", "atbash": "ch1.html", "caesar": "ch1.html", "cz-in": "ch1.html", "cz-k": "ch1.html", "cz-out": "ch1.html", "affine": "ch1.html", "af-in": "ch1.html", "af-a": "ch1.html", "af-b": "ch1.html", "af-out": "ch1.html", "substitution": "ch1.html", "xor": "ch1.html", "xr-p": "ch1.html", "xr-k": "ch1.html", "xr-out": "ch1.html", "otp": "ch1.html", "ch1-2": "ch1-2.html", "attacks": "ch1-2.html", "tm-g": "ch1-2.html", "tm-out": "ch1-2.html", "rng": "ch1-2.html", "stream-block": "ch1-2.html", "ecb": "ch1-2.html", "ar2": "ch1-2.html", "modes": "ch1-2.html", "ar3": "ch1-2.html", "ch1-sum": "ch1-2.html", "security-basics": "ch1-2.html", "ch2": "ch2.html", "modulo": "ch2.html", "clk": "ch2.html", "groups-zm": "ch2.html", "euclid": "ch2.html", "eea": "ch2.html", "ee-a": "ch2.html", "ee-b": "ch2.html", "ee-out": "ch2.html", "phi": "ch2.html", "fermat": "ch2.html", "ch2-2": "ch2-2.html", "rsa": "ch2-2.html", "rsa-enc": "ch2-2.html", "rsa-example": "ch2-2.html", "rsa-p": "ch2-2.html", "rsa-q": "ch2-2.html", "rsa-e": "ch2-2.html", "rsa-m": "ch2-2.html", "rsa-out": "ch2-2.html", "sam": "ch2-2.html", "sm-x": "ch2-2.html", "sm-e": "ch2-2.html", "sm-n": "ch2-2.html", "sm-out": "ch2-2.html", "side-channel": "ch2-2.html", "ch2-sum": "ch2-2.html", "ch3": "ch3.html", "ar4": "ch3.html", "groups": "ch3.html", "order": "ch3.html", "cyclic": "ch3.html", "cyc-svg": "ch3.html", "gr-p": "ch3.html", "gr-out": "ch3.html", "dh": "ch3.html", "dh-p": "ch3.html", "dh-g": "ch3.html", "dh-a": "ch3.html", "dh-b": "ch3.html", "dh-out": "ch3.html", "ch3-2": "ch3-2.html", "dlp": "ch3-2.html", "bsgs": "ch3-2.html", "bs-p": "ch3-2.html", "bs-g": "ch3-2.html", "bs-y": "ch3-2.html", "bs-out": "ch3-2.html", "dlp-compare": "ch3-2.html", "mitm": "ch3-2.html", "ar5": "ch3-2.html", "ar6": "ch3-2.html", "ch3-sum": "ch3-2.html", "hw1": "hw1.html", "quiz": "hw1.html", "quiz-box": "hw1.html", "quiz-score": "hw1.html", "ch4": "ch4.html", "why-symmetric": "ch4.html", "des-intro": "ch4.html", "confusion-diffusion": "ch4.html", "av-x": "ch4.html", "av-k": "ch4.html", "av-b": "ch4.html", "av-out": "ch4.html", "des-overview": "ch4.html", "d1": "ch4.html", "ip": "ch4.html", "feistel": "ch4.html", "d2": "ch4.html", "f-function": "ch4.html", "d3": "ch4.html", "sbox": "ch4.html", "sb-i": "ch4.html", "sb-x": "ch4.html", "sb-out": "ch4.html", "ch4-2": "ch4-2.html", "key-schedule": "ch4-2.html", "des-decrypt": "ch4-2.html", "des-x": "ch4-2.html", "des-k": "ch4-2.html", "des-out": "ch4-2.html", "des-attacks": "ch4-2.html", "double-des": "ch4-2.html", "d4": "ch4-2.html", "d5": "ch4-2.html", "triple-des": "ch4-2.html", "ch4-sum": "ch4-2.html", "ch5": "ch5.html", "aes-history": "ch5.html", "aes-params": "ch5.html", "aes-state": "ch5.html", "aes-round": "ch5.html", "a1": "ch5.html", "subbytes": "ch5.html", "asb-x": "ch5.html", "asb-out": "ch5.html", "shiftrows": "ch5.html", "sr-x": "ch5.html", "sr-out": "ch5.html", "mixcolumns": "ch5.html", "addroundkey": "ch5.html", "ch5-2": "ch5-2.html", "aes-last-round": "ch5-2.html", "aes-x": "ch5-2.html", "aes-k": "ch5-2.html", "aes-out": "ch5-2.html", "aav-x": "ch5-2.html", "aav-k": "ch5-2.html", "aav-b": "ch5-2.html", "aav-out": "ch5-2.html", "aes-decrypt": "ch5-2.html", "aesd-x": "ch5-2.html", "aesd-k": "ch5-2.html", "aesd-out": "ch5-2.html", "galois": "ch5-2.html", "ch5-sum": "ch5-2.html", "ch6": "ch6.html", "sig-why": "ch6.html", "sig-interface": "ch6.html", "sig-props": "ch6.html", "sig-symmetric": "ch6.html", "sig-keys": "ch6.html", "keyquiz": "ch6.html", "rsa-sig": "ch6.html", "sg-p": "ch6.html", "sg-q": "ch6.html", "sg-e": "ch6.html", "sg-m": "ch6.html", "sg-m2": "ch6.html", "sg-s2": "ch6.html", "sg-out": "ch6.html", "small-e": "ch6.html", "forgery": "ch6.html", "fg-n": "ch6.html", "fg-e": "ch6.html", "fg-s": "ch6.html", "fg-out": "ch6.html", "forgery-dos": "ch6.html", "padding": "ch6.html", "pd-n": "ch6.html", "pd-e": "ch6.html", "pd-k": "ch6.html", "pd-out": "ch6.html", "hash-sign": "ch6.html", "sig-practice": "ch6.html", "ch6-sum": "ch6.html", "ch7": "ch7.html", "hash-why": "ch7.html", "bs2-n": "ch7.html", "bs2-e": "ch7.html", "bs2-d": "ch7.html", "bs2-a": "ch7.html", "bs2-b": "ch7.html", "bs2-out": "ch7.html", "hash-reqs": "ch7.html", "sh-a": "ch7.html", "sh-b": "ch7.html", "sh-out": "ch7.html", "checksum": "ch7.html", "hash-props": "ch7.html", "pigeonhole": "ch7.html", "birthday": "ch7.html", "bd-n": "ch7.html", "bd-t": "ch7.html", "bd-bits": "ch7.html", "bd-out": "ch7.html", "merkle-damgard": "ch7.html", "mdA": "ch7.html", "hash-history": "ch7.html", "passwords": "ch7.html", "sl-p": "ch7.html", "sl-a": "ch7.html", "sl-b": "ch7.html", "sl-out": "ch7.html", "hash-flame": "ch7.html", "ch7-sum": "ch7.html", "hw2": "hw2.html", "hw2-said": "hw2.html", "hw2-theory": "hw2.html", "hw2-check": "hw2.html", "hw2-traps": "hw2.html", "ch8": "ch8.html", "btc-why": "ch8.html", "btc-keys": "ch8.html", "btc-wallets": "ch8.html", "btc-tx": "ch8.html", "tx-in": "ch8.html", "tx-outs": "ch8.html", "tx-out": "ch8.html", "btc-checks": "ch8.html", "btc-gossip": "ch8.html", "merkle-tree": "ch8.html", "mk-tx": "ch8.html", "mk-k": "ch8.html", "mk-out": "ch8.html", "ch8-2": "ch8-2.html", "btc-pow": "ch8-2.html", "pw-data": "ch8-2.html", "pw-k": "ch8-2.html", "pw-out": "ch8-2.html", "btc-difficulty": "ch8-2.html", "df-days": "ch8-2.html", "df-out": "ch8-2.html", "btc-consensus": "ch8-2.html", "btc-51": "ch8-2.html", "btc-reward": "ch8-2.html", "btc-pools": "ch8-2.html", "pl-sh": "ch8-2.html", "pl-r": "ch8-2.html", "pl-f": "ch8-2.html", "pl-out": "ch8-2.html", "ch8-3": "ch8-3.html", "btc-forks": "ch8-3.html", "btc-attacks": "ch8-3.html", "btc-privacy": "ch8-3.html", "btc-lifecycle": "ch8-3.html", "btc-limits": "ch8-3.html", "btc-exchanges": "ch8-3.html", "crypto-in-btc": "ch8-3.html", "ch8-sum": "ch8-3.html", "ch9": "ch9.html", "bc-model": "ch9.html", "bc-state": "ch9.html", "smart-contracts": "ch9.html", "gas": "ch9.html", "gs-g": "ch9.html", "gs-c": "ch9.html", "gs-p": "ch9.html", "gs-out": "ch9.html", "pos": "ch9.html", "bc-offchain": "ch9.html", "ch9-sum": "ch9.html"};var h=decodeURIComponent(location.hash.slice(1));if(h&&!document.getElementById(h)&&M[h])location.replace(M[h]+"#"+h);})();
