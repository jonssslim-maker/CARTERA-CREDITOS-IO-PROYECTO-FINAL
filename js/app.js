/* ====== utilidades ====== */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const H = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pc = x => (x * 100).toFixed(2) + '%', p1 = x => (x * 100).toFixed(1) + '%', f4 = x => x.toFixed(4), rg = n => [...Array(n).keys()], col = (M, j) => M.map(v => v[j]);
const COL = { G: '#6ee7a8', A: '#fbbf24', C: '#f87171', P: '#60a5fa' }, NM = { G: 'Al día', A: 'Atrasado', C: 'Castigado', P: 'Pagado' }, ICO = { G: '✅', A: '⏳', C: '⛔', P: '💳' };
const KO = 'mk5_obs', KE = 'mk5_esc', KM = 'mk5_mod';
let obs = [], esc = [], _e = null, S = { mod: 'def', v: 'inicio', h: 6, n0: 100, dist: 'mixta', d: [50, 30, 10, 10], g: 'G', x: 8, al: .5, mes: undefined, est: '', q: '', cli: '', msg: '' };
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (e) { return d } };
const save = () => { _e = null; try { localStorage.setItem(KO, JSON.stringify(obs)); localStorage.setItem(KE, JSON.stringify(esc)); localStorage.setItem(KM, JSON.stringify(S.mod)) } catch (e) { } };
const clasif = (d, c) => c === 'C' || c === 'P' ? c : d > 0 ? 'A' : 'G';
const meses = () => [...new Set(obs.map(o => o.mes))].sort(), last = () => meses().at(-1) || '';
const cartAt = m => creditos().map(c => { const o = c.a.filter(x => x.mes <= m).at(-1); return o ? { id: c.id, cli: c.cli, mes: o.mes, dias: o.dias, causal: o.causal, estado: o.estado } : null }).filter(Boolean);
const compo = m => { const L = cartAt(m); return E.map(e => L.filter(x => x.estado === e).length) };
const EST = () => _e || (_e = estimar(obs));
const PM = () => { if (S.mod === 'def') return BASE; const e = EST(); return e.ok ? e.P : null };
const creditos = () => { const g = {}; obs.forEach(o => (g[o.id] = g[o.id] || []).push(o)); return Object.entries(g).map(([id, a]) => { a = a.slice().sort((x, y) => idx(x.mes) - idx(y.mes)); return { id, cli: a[0].cli, a, ini: a[0].estado, fin: a.at(-1).estado } }) };
/* ====== CSV ====== */
const q = s => /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
const toCSV = () => 'id_credito,cliente,mes_corte,dias_atraso,causal_cierre,estado\n' + obs.map(o => [o.id, q(o.cli), o.mes, o.dias, o.causal, o.estado].join(',')).join('\n');
function parseCSV(t) { const R = []; t.replace(/^\uFEFF/, '').split(/\r?\n/).forEach(l => { if (!l.trim()) return; const c = []; let u = '', z = false; for (const ch of l) { if (ch === '"') z = !z; else if (ch === ',' && !z) { c.push(u); u = '' } else u += ch } c.push(u); R.push(c.map(x => x.trim())) }); return R }
function importarTxt(t) {
  const R = parseCSV(t); if (R.length < 2) return { a: 0, r: 0, e: 'El archivo está vacío.' }; const h = R[0].map(x => x.toLowerCase()), ix = n => h.indexOf(n), f = (c, n) => ix(n) >= 0 ? c[ix(n)] || '' : '';
  const need = ['id_credito', 'mes_corte', 'dias_atraso'].filter(n => ix(n) < 0); if (need.length) return { a: 0, r: R.length - 1, e: 'Faltan columnas: ' + need.join(', ') };
  const L = R.slice(1).map(c => { const k = f(c, 'causal_cierre').toUpperCase(); return { id: f(c, 'id_credito'), cli: f(c, 'cliente') || f(c, 'id_credito'), mes: f(c, 'mes_corte'), dias: parseInt(f(c, 'dias_atraso')), causal: k === 'CASTIGO' ? 'C' : k === 'PAGO' ? 'P' : k } });
  L.sort((x, y) => (/^\d{4}-\d{2}$/.test(x.mes) && /^\d{4}-\d{2}$/.test(y.mes)) ? idx(x.mes) - idx(y.mes) : 0);
  let a = 0, r = 0; L.forEach(o => { if (!o.id || validar(o, obs).length) { r++; return } o.estado = clasif(o.dias, o.causal); obs.push(o); a++ }); save(); return { a, r, e: '' }
}
function imp(i) { const f = i.files[0]; if (!f) return; f.text().then(t => { const x = importarTxt(t); S.msg = x.e ? '!' + x.e : (x.r ? '!' : '✔ ') + x.a + ' registros importados' + (x.r ? ', ' + x.r + ' rechazados (repetidos o inválidos).' : '.'); rr() }) }
const descargar = (n, t) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + t], { type: 'text/csv' })); a.download = n; a.click() };
/* ====== gráficos SVG ====== */
const XS = 'xmlns="http://www.w3.org/2000/svg"', TX = '#8EB69B', LT = '#DAF1DE';
const grid = (w, h, p, mx, fm) => [0, 1, 2, 3, 4].map(k => { const y = h - 30 - k / 4 * (h - 52); return `<line x1="${p}" x2="${w - 10}" y1="${y}" y2="${y}" stroke="#8EB69B" stroke-opacity=".2"/><text x="${p - 7}" y="${y + 4}" text-anchor="end" fill="${TX}" font-size="11">${fm(k / 4 * mx)}</text>` }).join('');
const wrap = (svg, se) => `<div class="ch">${svg}<div class="lgd">${se.map(x => `<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')}</div><div class="chb"><button onclick="amp(this)">⤢ Ampliar</button><button onclick="png(this)">⬇ PNG</button></div></div>`;
const pf = v => Math.round(v * 100) + '%';
function linea(lb, se, { w = 640, h = 260, max = 1, fm = pf } = {}) {
  const p = 46, X = i => p + i * (w - p - 14) / (lb.length - 1 || 1), Y = v => h - 30 - Math.min(max, v) / max * (h - 52);
  let s = `<svg ${XS} viewBox="0 0 ${w} ${h}" width="100%" role="img">` + grid(w, h, p, max, fm);
  lb.forEach((l, i) => { if (lb.length <= 13 || i % Math.ceil(lb.length / 10) == 0) s += `<text x="${X(i)}" y="${h - 10}" text-anchor="middle" fill="${TX}" font-size="11">${l}</text>` });
  se.forEach(a => s += `<polyline ${a.dash ? 'stroke-dasharray="6 5"' : 'pathLength="1" class="ln"'} fill="none" stroke="${a.c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${a.d.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/>`);
  return wrap(s + '</svg>', se)
}
function barras(cat, se, { w = 640, h = 260 } = {}) {
  const p = 46, gw = (w - p - 14) / cat.length, bw = Math.min(46, gw / (se.length + 1)), Y = v => h - 30 - Math.min(1, v) * (h - 52);
  let s = `<svg ${XS} viewBox="0 0 ${w} ${h}" width="100%" role="img">` + grid(w, h, p, 1, pf);
  cat.forEach((c, i) => {
    s += `<text x="${p + i * gw + gw / 2}" y="${h - 10}" text-anchor="middle" fill="${TX}" font-size="12">${c}</text>`;
    se.forEach((a, k) => { const v = a.d[i], x = p + i * gw + gw / 2 - se.length * bw / 2 + k * bw + 2; s += `<rect class="bar" style="animation-delay:${k * .1}s" x="${x}" y="${Y(v)}" width="${bw - 4}" height="${Math.max(0, h - 30 - Y(v))}" rx="6" fill="${a.c}" fill-opacity=".92"/><text x="${x + bw / 2 - 2}" y="${Y(v) - 5}" text-anchor="middle" fill="${LT}" font-size="10">${p1(v)}</text>` })
  });
  return wrap(s + '</svg>', se)
}
function apilada(cat, se, { w = 640, h = 260 } = {}) {
  const p = 46, gw = (w - p - 14) / cat.length, tot = cat.map((_, i) => se.reduce((s, a) => s + a.d[i], 0)), st = Math.max(1, Math.ceil(Math.max(...tot) / 4)), mx = st * 4, Y = v => h - 30 - v / mx * (h - 52);
  let s = `<svg ${XS} viewBox="0 0 ${w} ${h}" width="100%" role="img">` + grid(w, h, p, mx, v => Math.round(v));
  cat.forEach((c, i) => { let b = 0; s += `<text x="${p + i * gw + gw / 2}" y="${h - 10}" text-anchor="middle" fill="${TX}" font-size="11">${c}</text>`; se.forEach(a => { const v = a.d[i]; s += `<rect class="bar" x="${p + i * gw + gw * .15}" y="${Y(b + v)}" width="${gw * .7}" height="${Math.max(0, Y(b) - Y(b + v))}" fill="${a.c}" fill-opacity=".92"/>`; b += v }) });
  return wrap(s + '</svg>', se)
}
function dona(vals) {
  const r = 52, C = 2 * Math.PI * r, t = vals.reduce((a, b) => a + b, 0) || 1; let o = 0, s = `<svg ${XS} viewBox="0 0 160 160" width="210" role="img"><circle cx="80" cy="80" r="${r}" fill="none" stroke="#8EB69B" stroke-opacity=".15" stroke-width="22"/>`;
  vals.forEach((v, i) => { const l = v / t * C; s += `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${COL[E[i]]}" stroke-width="22" stroke-dasharray="${l} ${C - l}" stroke-dashoffset="${-o}" transform="rotate(-90 80 80)"/>`; o += l });
  return wrap(s + `<text x="80" y="87" text-anchor="middle" fill="${LT}" font-size="22" font-weight="700">${vals.reduce((a, b) => a + b, 0)}</text></svg>`, E.map((e, i) => ({ n: NM[e] + ' · ' + vals[i], c: COL[e] })))
}
function png(b) {
  const s = b.closest('.ch').querySelector('svg'), vb = s.viewBox.baseVal, c = document.createElement('canvas'), im = new Image(); c.width = vb.width * 2; c.height = vb.height * 2;
  im.onload = () => { const g = c.getContext('2d'); g.fillStyle = '#0B2B26'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); const a = document.createElement('a'); a.href = c.toDataURL(); a.download = 'grafico.png'; a.click() };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s))
}
function amp(b) {
  const w = b.closest('.ch'), c = b.closest('.card'); $('#mt').textContent = c ? c.querySelector('h3').textContent : ''; const cp = c && c.querySelector('.cap'); $('#mcap').textContent = cp ? cp.textContent : '';
  $('#mb').innerHTML = w.querySelector('svg').outerHTML + w.querySelector('.lgd').outerHTML + '<div class="chb"><button onclick="png(this)">⬇ PNG</button></div>'; $('#modal').hidden = false
}
const cerrar = () => { $('#modal').hidden = true }; document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar() });
/* ====== componentes ====== */
const tabla = (h, r) => `<div class="tw"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(f => `<tr>${f.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const matT = (M, fn = pc, mx = 1) => tabla(['', 'Al día', 'Atrasado', 'Castigado', 'Pagado'], M.map((r, i) => [`<b style="color:${COL[E[i]]}">${NM[E[i]]}</b>`, ...r.map(x => `<span class="hm" style="--a:${mx ? x / mx : 0}">${fn(x)}</span>`)]));
const card = (t, b, c = '') => `<section class="card"><h3>${t}</h3>${c ? `<p class="cap">${c}</p>` : ''}<div class="cb">${b}</div></section>`;
const kpi = (i, v, l, k, x = '') => `<div class="kpi tilt" style="--k:${k}"><div class="ico">${i}</div><div class="kn"><b>${v}</b><span>${l}</span></div>${x}</div>`;
const msgH = () => { const m = S.msg; S.msg = ''; return m ? `<div class="msg ${m[0] == '!' ? 'er' : 'ok'}">${H(m.slice(1))}</div>` : '' };
const pills = (a, cur, k) => `<div class="pills">${a.map(([v, l]) => `<button class="pl${v === cur ? ' on' : ''}" onclick="set('${k}','${v}')">${l}</button>`).join('')}</div>`;
const slider = (k, mn, mx, st, lb, v = S[k]) => `<label class="sl">${lb}: <b id="v_${k}">${v}</b><input class="rng" type="range" min="${mn}" max="${mx}" step="${st}" value="${v}" oninput="sl('${k}',this.value)"></label>`;
const hz = mx => { if (S.h > mx) S.h = mx; return `<div class="cg"><label>Horizonte${pills([[1, '1 mes'], [3, '3 meses'], [6, '6 meses'], [12, '12 meses']], S.h, 'h')}</label>${slider('h', 0, mx, 1, 'Meses proyectados')}</div>` };
const smp = n => { if (n <= 25) return rg(n); const s = Math.ceil(n / 20), r = rg(n).filter(i => i % s == 0); if (r.at(-1) !== n - 1) r.push(n - 1); return r };
const smp2 = n => { const s = Math.ceil(n / 12), r = rg(n).filter(i => i % s == 0); return r };
const DP = () => S.mod === 'csv' ? [['reg', 'Cartera registrada'], ['g', 'Todos al día'], ['a', 'Todos atrasados'], ['mixta', 'Mixta'], ['custom', 'Personalizada']] : [['g', 'Todos al día'], ['a', 'Todos atrasados'], ['mixta', 'Mixta 50/30/10/10'], ['custom', 'Personalizada']];
const dTot = () => S.d.reduce((a, b) => a + (+b || 0), 0);
const distCtl = () => `<div class="cg"><label>Distribución inicial${pills(DP(), S.dist, 'dist')}</label>${S.dist === 'custom' ? `<div class="dg">${E.map((e, i) => `<label>${NM[e]} %<input type="number" min="0" max="100" value="${S.d[i]}" oninput="S.d[${i}]=+this.value;dsum()"></label>`).join('')}<span id="dsum" class="ds ${Math.abs(dTot() - 100) < 1e-9 ? 'okk' : 'bad'}">Suma ${+dTot().toFixed(2)}%</span></div>` : ''}</div>`;
const nCtl = () => S.dist === 'reg' ? `<label>Créditos registrados<b class="big">${compo(last()).reduce((a, b) => a + b, 0)}</b></label>` : `<label>Cantidad de créditos${pills([[50, '50'], [100, '100'], [500, '500'], [1000, '1.000']], S.n0, 'n0')}<input type="number" min="1" step="1" value="${S.n0}" oninput="S.n0=+this.value;upd()"></label>`;
function v0N() {
  let v, N = S.n0;
  if (S.dist === 'reg') { const c = compo(last()); N = c.reduce((a, b) => a + b, 0); if (!N) return { err: 'Aún no hay créditos registrados.' }; v = c.map(x => x / N) }
  else if (S.dist === 'custom') { if (S.d.some(x => !(x >= 0))) return { err: 'Los porcentajes deben ser números mayores o iguales a 0.' }; if (Math.abs(dTot() - 100) > 1e-9) return { err: `La distribución debe sumar 100 % (suma actual: ${+dTot().toFixed(2)} %).` }; v = S.d.map(x => x / 100) }
  else v = { g: [1, 0, 0, 0], a: [0, 1, 0, 0], mixta: [.5, .3, .1, .1] }[S.dist];
  if (!Number.isInteger(N) || N < 1) return { err: 'La cantidad de créditos debe ser un entero mayor o igual a 1.' }; return { v, N }
}
const ind = (v, P) => { const a = absorb(P); return { c6: proy(v, P, 6)[6][2], cf: v[2] + v[0] * a.B[0][0] + v[1] * a.B[1][0], pf: v[3] + v[0] * a.B[0][1] + v[1] * a.B[1][1], t: v[0] * a.t[0] + v[1] * a.t[1] } };
const cmpTab = (b, s, N) => {
  const cl = x => pc(x) + (N ? ` <small>(${(x * N).toFixed(1)})</small>` : ''), d = (x, y, g) => { const z = (y - x) * 100; return `<b class="${Math.abs(z) < .005 ? '' : g * z > 0 ? 'up' : 'dn'}">${z > 0 ? '+' : ''}${z.toFixed(2)} pp</b>` }, dt = s.t - b.t;
  return tabla(['Indicador', 'Matriz actual', 'Con estrategia', 'Diferencia'], [['Castigo acumulado a 6 meses', cl(b.c6), cl(s.c6), d(b.c6, s.c6, -1)], ['Castigo final', cl(b.cf), cl(s.cf), d(b.cf, s.cf, -1)], ['Pago final', cl(b.pf), cl(s.pf), d(b.pf, s.pf, 1)], ['Meses esperados hasta el cierre', b.t.toFixed(2), s.t.toFixed(2), `<b class="${dt > 0 ? 'dn' : 'up'}">${dt > 0 ? '+' : ''}${dt.toFixed(2)} meses</b>`]])
};
const xEff = () => Math.min(S.x, Math.floor(PM()[1][2] * 100 + 1e-9));
const evoT = (p, N) => tabla(['Mes', ...E.map(e => NM[e])], smp(p.length).map(t => [t, ...p[t].map(x => N ? (x * N).toFixed(1) : pc(x))]));
function vacio() {
  const e = EST(), f = obs.length ? `Hay ${obs.length} registros, pero faltan transiciones mensuales consecutivas${e.tot[0] ? '' : ' desde G'}${e.tot[1] ? '' : ' desde A'}.` : 'Aún no hay datos cargados.';
  return `<section class="card vac"><div class="vi">📂</div><h3>${f}</h3><p class="cap">Importa el archivo CSV de datos ficticios o registra créditos mensuales.</p><div class="cb vb"><label class="btn">⬆ Importar archivo CSV<input type="file" accept=".csv,text/csv" hidden onchange="imp(this)"></label><button class="btn ghost" onclick="ir('gestion')">Registrar créditos</button></div></section>`
}
const spark = (d, k) => { const mx = Math.max(1, ...d), p = d.map((v, i) => `${i * 100 / (d.length - 1 || 1)},${27 - v / mx * 23}`).join(' '); return `<svg viewBox="0 0 100 30" preserveAspectRatio="none" class="spk"><polyline points="${p}" fill="none" stroke="${k}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>` };
const tr = d => { const x = d.at(-1) || 0, y = d.at(-2) || 0; if (!y) return '<i>— 0%</i>'; const z = (x - y) / y * 100; return `<i>${z >= 0 ? '▲' : '▼'} ${Math.abs(z).toFixed(0)}% vs mes anterior</i>` };
const rowsT = r => r.map(o => [H(o.cli), o.mes, o.dias, o.causal === 'C' ? 'Castigo' : o.causal === 'P' ? 'Pago' : '—', `<span class="pill" style="--k:${COL[o.estado]}">${NM[o.estado]}</span>`]);
/* ====== vistas ====== */
const VIEW = {
  inicio: {
    t: 'Inicio', s: () => '', c: () => {
      const hero = `<section class="hero"><div><span class="chip">${S.mod === 'def' ? 'Matriz del docente' : 'Datos de CSV'}</span><h1>Cadenas de Markov<em>para tu cartera de créditos</em></h1><p>Proyecciones, desenlaces finales y estrategia de regularización.</p><div class="sts">${E.map(e => `<span style="--k:${COL[e]}"><i></i>${NM[e]}</span>`).join('')}</div></div><div class="lg3d tilt"><img src="img/logo.png" alt="Sistema de Análisis de Cartera de Créditos"></div></section>`;
      if (S.mod === 'def') {
        const a = absorb(BASE), g = col(proy([1, 0, 0, 0], BASE, 12), 2), s = col(proy([0, 1, 0, 0], BASE, 12), 2);
        return hero + `<div class="kpis">${kpi('⛔', pc(a.B[0][0]), 'Castigo final · desde al día', COL.C)}${kpi('⛔', pc(a.B[1][0]), 'Castigo final · desde atrasado', COL.C)}${kpi('💳', pc(a.B[0][1]), 'Pago final · desde al día', COL.P)}${kpi('⏱️', a.t[0].toFixed(1) + ' / ' + a.t[1].toFixed(1), 'Meses al cierre · al día / atrasado', COL.G)}</div>
  <div class="g2">${card('Castigo acumulado a 12 meses', linea(rg(13), [{ n: 'Empieza al día', c: COL.G, d: g }, { n: 'Empieza atrasado', c: COL.A, d: s }]), 'Probabilidad de estar castigado, mes a mes.')}${card('Estados del crédito', tabla(['Estado', 'Significado', 'Tipo'], [['Al día', 'Sin días de atraso', 'Transitorio'], ['Atrasado', 'Con días de atraso', 'Transitorio'], ['Castigado', 'Castigo definitivo', 'Absorbente'], ['Pagado', 'Cancelado por completo', 'Absorbente']]), 'Los absorbentes no cambian una vez alcanzados.')}</div>`
      }
      if (!obs.length) return hero + vacio();
      const m = last(), c = compo(m), t = c.reduce((a, b) => a + b, 0), ms = meses();
      return hero + `<div class="kpis">${kpi('👥', t, 'Créditos registrados', '#DAF1DE')}${E.map((e, i) => kpi(ICO[e], c[i], NM[e] + ' · ' + (t ? p1(c[i] / t) : '0%'), COL[e])).join('')}</div><div class="g2">${card('Composición actual', dona(c), 'Estado actual de cada crédito registrado.')}${card('Evolución de la cartera', apilada(ms.map(x => x.slice(2)), E.map((e, j) => ({ n: NM[e], c: COL[e], d: ms.map(m => compo(m)[j]) }))), 'Créditos en cada estado al cierre de cada mes.')}</div>`
    }
  },
  gestion: {
    t: 'Gestión de créditos', s: () => 'Importa, registra y exporta los datos de la modalidad CSV.', csv: 1, c: () => {
      const cl = [...new Set(obs.map(o => o.cli))].sort();
      return `<div class="g2">${card('Importar y exportar', `<div class="cb0"><label class="btn">⬆ Importar archivo CSV<input type="file" accept=".csv,text/csv" hidden onchange="imp(this)"></label><button class="btn ghost" onclick="descargar('observaciones.csv',toCSV())">⬇ Exportar observaciones</button></div>`, `${obs.length} registros · ${cl.length} clientes`)}
 ${card('Registrar observación', `<div class="ctl"><label>Cliente<input id="g1" list="dl" placeholder="Nombre y apellido"><datalist id="dl">${cl.map(c => `<option value="${H(c)}">`).join('')}</datalist></label><label>Mes de corte<input id="g2" type="month"></label><label>Días de atraso<input id="g3" type="number" min="0" value="0"></label><label>Cierre<select id="g4"><option value="">Sin cierre</option><option value="C">Castigo</option><option value="P">Pago total</option></select></label></div><button class="btn" onclick="guardarObs()">Guardar registro</button>`)}</div>
 ${card('Estructura del archivo CSV', tabla(['Atributo', 'Contenido', 'Ejemplo'], [['id_credito', 'Código interno del crédito', 'CR001'], ['cliente', 'Nombre del cliente', 'Ana Mamani'], ['mes_corte', 'Mes de la observación', '2026-03'], ['dias_atraso', 'Días de atraso (0 = al día)', '15'], ['causal_cierre', 'C castigo · P pago total · vacío sin cierre', 'C'], ['estado', 'G, A, C o P (se recalcula)', 'A']]), 'Columnas del archivo que se importa y se exporta.')}
 ${card('Últimos registros', tabla(['Cliente', 'Mes', 'Días', 'Cierre', 'Estado'], rowsT(obs.slice(-10).reverse())))}${obs.length ? `<button class="btn ghost danger" onclick="vaciar()">Vaciar datos CSV</button>` : ''}`
    }
  },
  consulta: {
    t: 'Consulta de cartera', s: () => 'Estado de los créditos registrados al cierre de cada mes.', csv: 1, c: () => {
      if (!obs.length) return vacio(); const ms = meses(); if (!S.mes) S.mes = ms.at(-1);
      const L = cartAt(S.mes), rows = L.filter(x => (!S.est || x.estado === S.est) && (!S.q || x.cli.toLowerCase().includes(S.q.toLowerCase())));
      const c = E.map(e => rows.filter(x => x.estado === e).length), t = rows.length, cm = ms.map(compo), ser = E.map((e, j) => cm.map(v => v[j]));
      const cr = creditos(), fila = e => { const a = cr.filter(x => x.ini === e), C = a.filter(x => x.fin === 'C').length, Pp = a.filter(x => x.fin === 'P').length, f = n => `${n} <small>(${a.length ? p1(n / a.length) : '0%'})</small>`; return [e === 'G' ? 'Empezaron al día' : 'Empezaron atrasados', a.length, f(C), f(Pp), f(a.length - C - Pp)] };
      return `<div class="ctl"><label>Mes de corte<select onchange="set('mes',this.value)">${ms.map(m => `<option ${S.mes == m ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Estado<select onchange="set('est',this.value)"><option value="">Todos</option>${E.map(e => `<option value="${e}" ${S.est == e ? 'selected' : ''}>${NM[e]}</option>`).join('')}</select></label><label>Cliente<input value="${H(S.q)}" placeholder="Buscar nombre" onchange="set('q',this.value)"></label></div>
 <div class="kpis">${kpi('👥', t, 'Créditos seleccionados', '#DAF1DE')}${E.map((e, i) => kpi(ICO[e], c[i], NM[e] + ' · ' + (t ? p1(c[i] / t) : '0%'), COL[e], tr(ser[i]) + spark(ser[i], COL[e]))).join('')}</div>
 <div class="g2">${card('Composición', dona(c), 'Créditos seleccionados según su estado al cierre del mes.')}${card('Créditos (' + Math.min(t, 40) + ' de ' + t + ')', tabla(['Cliente', 'Último registro', 'Días', 'Cierre', 'Estado'], rowsT(rows.slice(0, 40))))}</div>
 ${card('Cómo empezaron y cómo terminaron', tabla(['Inicio del crédito', 'Créditos', 'Terminaron castigados', 'Terminaron pagados', 'Siguen abiertos'], [fila('G'), fila('A')]), 'Todos los créditos registrados, según su primer estado observado.')}`
    }
  },
  matriz: {
    t: 'Matriz', s: () => S.mod === 'def' ? 'Probabilidad de pasar de un estado al del mes siguiente.' : 'Probabilidades estimadas con las transiciones mensuales registradas.', c: () => {
      if (S.mod === 'def') return `<div class="g2">${card('Matriz del docente', matT(BASE), 'Filas: estado actual · columnas: estado del mes siguiente.')}${card('Hacia dónde pasa un crédito', barras(['Desde al día', 'Desde atrasado'], E.map((e, j) => ({ n: NM[e], c: COL[e], d: [BASE[0][j], BASE[1][j]] }))), 'Probabilidad de cada estado un mes después.')}</div>`;
      if (!obs.length) return vacio(); const e = EST(), tt = e.tot[0] + e.tot[1], bajo = [0, 1].filter(i => e.tot[i] > 0 && e.tot[i] < 10).map(i => NM[E[i]]);
      return (e.ok ? '' : vacio()) + (bajo.length ? `<div class="msg er">Pocas transiciones desde: ${bajo.join(', ')}. La estimación puede ser poco precisa.</div>` : '') + `<div class="g2">${card('Matriz estimada', matT(e.P), `${tt} transiciones mensuales consecutivas.`)}${card('Conteo de transiciones', tabla(['', 'Al día', 'Atrasado', 'Castigado', 'Pagado', 'Total'], e.n.slice(0, 2).map((r, i) => [`<b style="color:${COL[E[i]]}">${NM[E[i]]}</b>`, ...r, `<b>${e.tot[i]}</b>`])), 'Cantidad de cambios observados entre meses consecutivos.')}</div>` +
        (e.ok ? card('Diferencia frente a la matriz del docente', tabla(['', 'Al día', 'Atrasado', 'Castigado', 'Pagado'], [0, 1].map(i => [`<b style="color:${COL[E[i]]}">${NM[E[i]]}</b>`, ...e.P[i].map((x, j) => { const z = (x - BASE[i][j]) * 100; return `<span class="${Math.abs(z) < .005 ? '' : z > 0 ? 'up' : 'dn'}">${z > 0 ? '+' : ''}${z.toFixed(2)} pp</span>` })])), 'Estimada menos docente, en puntos porcentuales.') : '')
    }
  },
  individual: {
    t: 'Análisis individual', m: 1, s: () => S.mod === 'def' ? 'Probabilidad de cada estado para un crédito que empieza al día o atrasado.' : 'Historial de un cliente y su proyección según el modelo.',
    c: () => {
      if (S.mod === 'def') return `<div class="ctl"><label>Estado inicial${pills([['G', 'Empieza al día'], ['A', 'Empieza atrasado']], S.g, 'g')}</label>${hz(60)}</div><div id="res">${VIEW.individual.r()}</div>`;
      const cr = creditos().sort((a, b) => a.cli.localeCompare(b.cli)); if (!cr.find(x => x.id === S.cli)) S.cli = cr[0].id;
      return `<div class="ctl"><label>Cliente<select onchange="set('cli',this.value)">${cr.map(x => `<option value="${x.id}" ${x.id === S.cli ? 'selected' : ''}>${H(x.cli)}</option>`).join('')}</select></label>${hz(24)}</div><div id="res">${VIEW.individual.r()}</div>`
    },
    r: () => {
      const P = PM(), a = absorb(P); let s0, ex = '';
      if (S.mod === 'def') { s0 = S.g } else {
        const c = creditos().find(x => x.id === S.cli), O = c.a; s0 = c.fin;
        const tl = `<div class="tl">${O.map(o => `<span style="--k:${COL[o.estado]}" title="${o.mes} · ${o.dias} días"><b>${o.estado}</b><small>${o.mes.slice(2)}</small></span>`).join('')}</div>`,
          cmpR = []; for (let i = 1; i < O.length; i++)if (idx(O[i].mes) - idx(O[i - 1].mes) === 1) { const a1 = E.indexOf(O[i - 1].estado), b1 = E.indexOf(O[i].estado); cmpR.push([O[i - 1].mes.slice(2) + ' → ' + O[i].mes.slice(2), `${NM[E[a1]]} → ${NM[E[b1]]}`, pc(P[a1][b1])]) }
        ex = `<div class="kpis">${kpi('🚦', 'Empezó ' + (c.ini === 'G' ? 'al día' : c.ini === 'A' ? 'atrasado' : 'cerrado'), 'Primer estado observado', '#DAF1DE')}${kpi(ICO[c.fin], NM[c.fin], 'Estado actual', COL[c.fin])}${kpi('📅', O.length, 'Meses observados', '#8EB69B')}</div>
   <div class="g2">${card('Historial', tl + tabla(['Mes', 'Días de atraso', 'Estado'], O.map(o => [o.mes, o.dias, `<span class="pill" style="--k:${COL[o.estado]}">${NM[o.estado]}</span>`])), 'Estado de cada mes observado.')}${card('Lo observado frente al modelo', cmpR.length ? tabla(['Meses', 'Cambio observado', 'Probabilidad del modelo'], cmpR) : 'Sin meses consecutivos.', 'Probabilidad que el modelo asigna a cada cambio registrado.')}</div>`;
        if (s0 === 'C' || s0 === 'P') return ex + `<div class="msg">Este crédito ya está cerrado como ${NM[s0].toLowerCase()}: no cambiará de estado.</div>`
      }
      const i = s0 === 'G' ? 0 : 1, p = proy(i ? [0, 1, 0, 0] : [1, 0, 0, 0], P, S.h), vh = p.at(-1), tit = S.mod === 'def' ? '' : ' desde el estado actual';
      return ex + `<div class="kpis">${E.map((e, j) => kpi(ICO[e], pc(vh[j]), NM[e] + ' a ' + S.h + ' meses', COL[e])).join('')}</div>
  <div class="g2">${card('Evolución de las probabilidades' + tit, linea(rg(p.length), E.map((e, j) => ({ n: NM[e], c: COL[e], d: col(p, j) }))), 'Probabilidad de cada estado mes a mes; el modelo no asegura un estado concreto.')}${card('Desenlace final' + tit, `<div class="kpis">${kpi('⛔', pc(a.B[i][0]), 'Castigo final', COL.C)}${kpi('💳', pc(a.B[i][1]), 'Pago final', COL.P)}${kpi('⏱️', a.t[i].toFixed(2), 'Meses al cierre', COL.G)}</div>`, 'Resultado sin límite de meses.')}</div>${card('Tabla de evolución', evoT(p))}`
    }
  },
  cartera: {
    t: 'Análisis de cartera', m: 1, s: () => 'Cantidades esperadas de créditos por estado en el horizonte elegido.', c: () => `<div class="cc">${distCtl()}${nCtl()}${hz(36)}</div><div id="res">${VIEW.cartera.r()}</div>`,
    r: () => {
      const x = v0N(); if (x.err) return `<div class="msg er">${x.err}</div>`; const P = PM(), p = proy(x.v, P, S.h), vh = p.at(-1), N = x.N, ix = smp2(p.length);
      return `<div class="kpis">${E.map((e, j) => kpi(ICO[e], (vh[j] * N).toFixed(1), NM[e] + ' esperados · ' + p1(vh[j]), COL[e])).join('')}</div>
  <div class="g2">${card('Evolución de la cartera', apilada(ix.map(t => 'm' + t), E.map((e, j) => ({ n: NM[e], c: COL[e], d: ix.map(t => p[t][j] * N) }))), 'Créditos esperados en cada estado por mes.')}${card('Castigados y pagados esperados', linea(rg(p.length), [{ n: 'Castigados', c: COL.C, d: col(p, 2).map(v => v * N) }, { n: 'Pagados', c: COL.P, d: col(p, 3).map(v => v * N) }], { max: N, fm: v => Math.round(v) }), 'Cantidad esperada acumulada de créditos cerrados.')}</div>${card('Cantidades esperadas por mes', evoT(p, N), 'Valores esperados del modelo, no cantidades reales observadas.')}`
    }
  },
  proyecciones: {
    t: 'Proyecciones', m: 1, s: () => 'Evolución mensual desde un crédito al día y desde uno atrasado.', c: () => `<div class="ctl">${hz(60)}</div><div id="res">${VIEW.proyecciones.r()}</div>`,
    r: () => {
      const P = PM(), mk = (g, t) => { const p = proy(g ? [0, 1, 0, 0] : [1, 0, 0, 0], P, S.h); return card(t, linea(rg(p.length), E.map((e, j) => ({ n: NM[e], c: COL[e], d: col(p, j) }))) + evoT(p), 'Probabilidad de cada estado, mes por mes.') };
      return `<div class="g2">${mk(0, 'Crédito que empieza al día')}${mk(1, 'Crédito que empieza atrasado')}</div>`
    }
  },
  absorbentes: {
    t: 'Estados absorbentes', m: 1, s: () => 'Cómo terminan los créditos y cuánto tardan en cerrarse.', c: () => {
      const P = PM(), a = absorb(P), m = (M, r, cc) => tabla(['', ...cc], M.map((f, i) => [`<b>${r[i]}</b>`, ...f.map(f4)])), g = proy([1, 0, 0, 0], P, 60), b = proy([0, 1, 0, 0], P, 60);
      return `<div class="kpis">${kpi('⛔', pc(a.B[0][0]), 'Castigo final · desde al día', COL.C)}${kpi('⛔', pc(a.B[1][0]), 'Castigo final · desde atrasado', COL.C)}${kpi('💳', pc(a.B[0][1]), 'Pago final · desde al día', COL.P)}${kpi('⏱️', a.t[0].toFixed(2) + ' / ' + a.t[1].toFixed(2), 'Meses al cierre · al día / atrasado', COL.G)}</div>
 <div class="g2">${card('Desenlace final', barras(['Desde al día', 'Desde atrasado'], [{ n: 'Castigo final', c: COL.C, d: [a.B[0][0], a.B[1][0]] }, { n: 'Pago final', c: COL.P, d: [a.B[0][1], a.B[1][1]] }]), 'Probabilidad de terminar castigado o pagado.')}${card('Tiempo hasta el cierre', tabla(['Empieza', 'Meses esperados'], [['Al día', a.t[0].toFixed(4)], ['Atrasado', a.t[1].toFixed(4)], ['Castigado o pagado', '0 (ya cerrado)']]), 'Los créditos cerrados no cambian de estado.')}</div>
 <div class="g2">${card('Cambios entre estados abiertos', m(a.Q, ['Al día', 'Atrasado'], ['Al día', 'Atrasado']), 'Probabilidad de seguir abierto el mes siguiente.')}${card('Paso a estados finales', m(a.R, ['Al día', 'Atrasado'], ['Castigado', 'Pagado']), 'Probabilidad de cerrarse el mes siguiente.')}</div>
 <div class="g2">${card('Matriz fundamental', m(a.N, ['Al día', 'Atrasado'], ['Al día', 'Atrasado']), 'Meses esperados en cada estado abierto antes de cerrar.')}${card('Probabilidades finales', m(a.B, ['Al día', 'Atrasado'], ['Castigado', 'Pagado']), 'Cada fila suma 100 %.')}</div>
 ${card('Distribución estacionaria', `<div class="ctl"><label class="sl">Valor de α: <b id="allab">${S.al.toFixed(2)}</b><input class="rng" type="range" min="0" max="1" step=".01" value="${S.al}" oninput="alfa(this.value)" aria-label="alfa"></label></div><p id="alres" class="cap" style="padding:0">${alTxt(S.al)}</p>`, 'Hay infinitas distribuciones estacionarias (0, 0, α, 1−α): la final depende de cómo empieza el crédito.')}
 ${card('Convergencia a largo plazo', linea(rg(61), [{ n: 'Castigo desde al día', c: COL.C, d: col(g, 2) }, { n: 'Pago desde al día', c: COL.P, d: col(g, 3) }, { n: 'Castigo desde atrasado', c: COL.C, d: col(b, 2), dash: 1 }, { n: 'Pago desde atrasado', c: COL.P, d: col(b, 3), dash: 1 }]), 'A 60 meses casi todos los créditos ya están cerrados.')}`
    }
  },
  estrategia: {
    t: 'Estrategia de regularización', m: 1, s: () => 'Compara la matriz actual con trasladar probabilidad de castigo a regularización.',
    c: () => { const P = PM(), mx = Math.floor(P[1][2] * 100 + 1e-9); return `<div class="cc">${slider('x', 0, mx, 1, 'Puntos porcentuales de A→C hacia A→G', xEff())}${distCtl()}${nCtl()}<button class="btn" onclick="guardarEsc()">Guardar escenario</button></div><div id="res">${VIEW.estrategia.r()}</div>` },
    r: () => {
      const P = PM(), x = xEff(), M = modif(P, 1, 2, 0, x), a0 = absorb(P), a1 = absorb(M), G = [1, 0, 0, 0], A = [0, 1, 0, 0], t = VIEW, xv = v0N(), c12 = (Pm, v) => col(proy(v, Pm, 12), 2), two = v => linea(rg(13), [{ n: 'Matriz actual', c: COL.C, d: c12(P, v) }, { n: 'Con estrategia', c: COL.G, d: c12(M, v) }]);
      return `<div class="g2">${card('Matriz actual', matT(P), 'Sin cambios: se conserva siempre.')}${card('Matriz con estrategia', matT(M), `${x} puntos porcentuales pasan de castigado a al día.`)}</div>
  <div class="g2">${card('Un crédito que empieza al día', cmpTab(ind(G, P), ind(G, M)))}${card('Un crédito que empieza atrasado', cmpTab(ind(A, P), ind(A, M)))}</div>
  ${card('Toda la cartera' + (S.dist === 'reg' ? ' registrada' : ''), xv.err ? `<div class="msg er">${xv.err}</div>` : cmpTab(ind(xv.v, P), ind(xv.v, M), xv.N), 'Mismo estado inicial y horizonte en ambas matrices. Entre paréntesis, créditos esperados; el tiempo es el promedio de la cartera.')}
  <div class="g2">${card('Castigo acumulado · empieza al día', two(G), 'Probabilidad de estar castigado en los próximos 12 meses.')}${card('Castigo acumulado · empieza atrasado', two(A), 'Probabilidad de estar castigado en los próximos 12 meses.')}</div>
  ${card('Probabilidades finales', barras(['Castigo (al día)', 'Pago (al día)', 'Castigo (atrasado)', 'Pago (atrasado)'], [{ n: 'Matriz actual', c: '#235347', d: [a0.B[0][0], a0.B[0][1], a0.B[1][0], a0.B[1][1]] }, { n: 'Con estrategia', c: '#DAF1DE', d: [a1.B[0][0], a1.B[0][1], a1.B[1][0], a1.B[1][1]] }]), 'Desenlace final con y sin estrategia.')}`
    }
  },
  resultados: {
    t: 'Resultados y reportes', m: 1, s: () => 'Respuestas del sistema, escenarios guardados y exportación.', c: () => {
      const P = PM(), a = absorb(P), D = absorb(BASE), xe = Math.min(8, Math.floor(P[1][2] * 100 + 1e-9)), M = modif(P, 1, 2, 0, xe), b = absorb(M), g6 = proy([1, 0, 0, 0], P, 6)[6], a6 = proy([0, 1, 0, 0], P, 6)[6], m = last(), c = compo(m), T = c.reduce((x, y) => x + y, 0), R = [], Q = (x, y) => R.push([x, y]);
      if (S.mod === 'csv') E.forEach((e, i) => Q(`¿Cuántos créditos están ${{ G: 'al día', A: 'atrasados', C: 'castigados', P: 'pagados' }[e]}?`, `${c[i]} de ${T} (${m})`));
      const fr = v => E.map((e, j) => `${NM[e]} ${p1(v[j])}`).join(' · ');
      Q('¿Cómo evolucionará la cartera en los próximos meses?', `A 6 meses, desde al día: ${fr(g6)}. Desde atrasado: ${fr(a6)}.`);
      Q('¿Qué probabilidad tiene un crédito de terminar castigado?', `Desde al día ${pc(a.B[0][0])} · desde atrasado ${pc(a.B[1][0])}`);
      Q('¿Qué probabilidad tiene de terminar pagado?', `Desde al día ${pc(a.B[0][1])} · desde atrasado ${pc(a.B[1][1])}`);
      Q('¿Cuánto tiempo se espera hasta el cierre?', `Desde al día ${a.t[0].toFixed(2)} meses · desde atrasado ${a.t[1].toFixed(2)} meses`);
      Q('¿Qué sucede si comienza al día?', `Castigo final ${pc(a.B[0][0])}, pago final ${pc(a.B[0][1])}, cierre en ${a.t[0].toFixed(2)} meses`);
      Q('¿Qué sucede si comienza atrasado?', `Castigo final ${pc(a.B[1][0])}, pago final ${pc(a.B[1][1])}, cierre en ${a.t[1].toFixed(2)} meses`);
      Q('¿Qué resultados da la matriz del docente?', `Castigo final ${pc(D.B[0][0])} (al día) y ${pc(D.B[1][0])} (atrasado); cierre en ${D.t[0].toFixed(2)} y ${D.t[1].toFixed(2)} meses`);
      if (S.mod === 'csv') Q('¿Qué resultados da la matriz estimada desde CSV?', `Castigo final ${pc(a.B[0][0])} (al día) y ${pc(a.B[1][0])} (atrasado); cierre en ${a.t[0].toFixed(2)} y ${a.t[1].toFixed(2)} meses`);
      Q(`¿Cómo cambia el comportamiento con la estrategia (${xe} pp)?`, `Castigo final desde atrasado: ${pc(a.B[1][0])} → ${pc(b.B[1][0])}; desde al día: ${pc(a.B[0][0])} → ${pc(b.B[0][0])}`);
      Q('¿La estrategia reduce el castigo final?', b.B[1][0] < a.B[1][0] - 1e-12 ? 'Sí, en ambos estados iniciales.' : 'No hay reducción con el valor actual.');
      Q('¿Aumenta o disminuye el tiempo esperado de cierre?', `${b.t[1] > a.t[1] ? 'Aumenta' : 'Disminuye'}: ${a.t[0].toFixed(2)} → ${b.t[0].toFixed(2)} meses (al día) y ${a.t[1].toFixed(2)} → ${b.t[1].toFixed(2)} (atrasado)`);
      const T2 = tests(), ok = T2.filter(x => x[1]).length, P0 = S.mod === 'csv' ? EST() : null;
      return `${card('Respuestas del sistema', tabla(['Pregunta', 'Respuesta'], R), 'Calculadas con la modalidad activa.')}
 ${card('Escenarios guardados', esc.length ? tabla(['Nombre', 'Descripción', 'Fecha', ''], esc.map(e => [H(e.nombre), H(e.desc), e.fecha, `<button class="chb2" onclick="borrarEsc('${e.id}')">Eliminar</button>`])) : 'Aún no hay escenarios. Guárdalos desde Estrategia.')}
 ${card('Exportar', `<div class="cb0" style="padding:0"><button class="btn ghost" onclick="descargar('observaciones.csv',toCSV())">⬇ observaciones.csv</button><button class="btn ghost" onclick="descargar('escenarios.csv',escCSV())">⬇ escenarios.csv</button><button class="btn ghost" onclick="descargar('matrices.csv',matCSV())">⬇ matrices.csv</button></div>`, 'Cada gráfico se descarga como imagen con su botón PNG.')}
 <details class="card"><summary>Verificación del sistema · ${ok}/${T2.length} pruebas superadas</summary><div class="cb">${tabla(['Prueba', 'Resultado'], T2.map(([n, r]) => [n, r ? '<b class="up">✔ Pasa</b>' : '<b class="bad">✘ Falla</b>']))}</div></details>`
    }
  }
};
/* ====== acciones ====== */
const alTxt = al => { const P = PM(), pi = [0, 0, al, 1 - al], d = Math.max(...vmul(pi, P).map((x, i) => Math.abs(x - pi[i]))); return `π = (${pi.map(x => x.toFixed(2)).join(', ')}) · suma ${pi.reduce((s, x) => s + x, 0).toFixed(2)} · diferencia máxima ${d.toExponential(1)} → <b class="${d < TOL ? 'up' : 'bad'}">${d < TOL ? 'es estacionaria' : 'no es estacionaria'}</b>` };
function alfa(v) { S.al = +v; $('#allab').textContent = S.al.toFixed(2); $('#alres').innerHTML = alTxt(S.al) }
function set(k, v) { S[k] = /^\d+$/.test(v) ? +v : v; rr() }
function sl(k, v) { S[k] = +v; const e = $('#v_' + k); if (e) e.textContent = S[k]; upd() }
function dsum() { const e = $('#dsum'); if (e) { e.textContent = 'Suma ' + (+dTot().toFixed(2)) + '%'; e.className = 'ds ' + (Math.abs(dTot() - 100) < 1e-9 ? 'okk' : 'bad') } upd() }
function upd() { const r = $('#res'); if (!r || !VIEW[S.v].r) return; r.classList.add('noa'); r.innerHTML = VIEW[S.v].r() }
function guardarObs() {
  const cli = $('#g1').value.trim(), mes = $('#g2').value, dias = parseInt($('#g3').value), causal = $('#g4').value;
  if (!cli) { S.msg = '!Escribe el nombre del cliente.'; return rr() }
  const ex = obs.find(o => o.cli.toLowerCase() === cli.toLowerCase()); let id = ex ? ex.id : 'CR' + String(obs.reduce((m, o) => Math.max(m, parseInt(o.id.replace(/\D/g, '')) || 0), 0) + 1).padStart(3, '0');
  const o = { id, cli: ex ? ex.cli : cli, mes, dias, causal }, e = validar(o, obs); if (e.length) { S.msg = '!' + e.join(' · '); return rr() }
  o.estado = clasif(dias, causal); obs.push(o); save(); S.msg = '✔ Registro guardado: ' + o.cli + ' · ' + mes + ' · ' + NM[o.estado]; rr()
}
function vaciar() { if (confirm('¿Eliminar todos los datos de la modalidad CSV?')) { obs = []; save(); S.mes = undefined; S.msg = '✔ Datos eliminados.'; rr() } }
function guardarEsc() { const P = PM(), x = xEff(), n = esc.reduce((m, e) => Math.max(m, parseInt(e.id.slice(3))), 0) + 1; esc.push({ id: 'ESC' + String(n).padStart(3, '0'), nombre: `Regularización ${x} pp`, desc: `Traslado de ${x} puntos porcentuales de A→C a A→G sobre la matriz ${S.mod === 'def' ? 'del docente' : 'estimada'}`, tipo: 'regularizacion', fecha: new Date().toISOString().slice(0, 10), M: modif(P, 1, 2, 0, x) }); save(); S.msg = '✔ Escenario guardado.'; rr() }
function borrarEsc(id) { esc = esc.filter(e => e.id !== id); save(); rr() }
const escCSV = () => { const R = ['id_escenario,nombre,descripcion,tipo,fecha_creacion', 'BASE_DOCENTE,Matriz del docente,Matriz entregada por el docente,base,']; if (EST().ok) R.push('ESTIMADA_CSV,Matriz estimada,Estimada con datos CSV,estimada,'); esc.forEach(e => R.push([e.id, q(e.nombre), q(e.desc), e.tipo, e.fecha].join(','))); return R.join('\n') };
const matCSV = () => { const R = ['id_escenario,estado_origen,estado_destino,probabilidad'], add = (id, M) => M.forEach((r, i) => r.forEach((p, j) => R.push(`${id},${E[i]},${E[j]},${p}`))); add('BASE_DOCENTE', BASE); if (EST().ok) add('ESTIMADA_CSV', EST().P); esc.forEach(e => add(e.id, e.M)); return R.join('\n') };
function tests() {
  const T = [], t = (n, f) => { let r; try { r = f() } catch (e) { r = false } T.push([n, r]) }, ab = absorb(BASE);
  t('Horizonte 0 devuelve la distribución inicial', () => proy([.3, .7, 0, 0], BASE, 0)[0].join() === '0.3,0.7,0,0');
  t('Horizonte 1 desde G coincide con la fila G', () => proy([1, 0, 0, 0], BASE, 1)[1].every((x, i) => Math.abs(x - BASE[0][i]) < TOL));
  t('Proyección a 6 meses coincide con la potencia de la matriz', () => { const a = proy([1, 0, 0, 0], BASE, 6)[6], b = pot(BASE, 6)[0]; return a.every((x, i) => Math.abs(x - b[i]) < TOL) });
  t('Castigo final desde G ≈ 0.3932 y desde A ≈ 0.5097', () => Math.abs(ab.B[0][0] - .3932) < 5e-5 && Math.abs(ab.B[1][0] - .5097) < 5e-5);
  t('Meses hasta el cierre ≈ 8.2524 (G) y 6.0680 (A)', () => Math.abs(ab.t[0] - 8.2524) < 5e-4 && Math.abs(ab.t[1] - 6.068) < 5e-4);
  t('Las filas de las probabilidades finales suman 1', () => ab.B.every(r => Math.abs(r[0] + r[1] - 1) < TOL));
  t('Estrategia: fila A = (0.40, 0.40, 0.10, 0.10) y matriz base intacta', () => { const M = modif(BASE, 1, 2, 0, 8); return M[1].every((x, i) => Math.abs(x - [.4, .4, .1, .1][i]) < TOL) && BASE[1][2] === .18 });
  t('Estimación verificable a mano: 8 G→G y 2 G→A ⇒ 0.80 / 0.20', () => { const o = []; for (let i = 0; i < 10; i++)o.push({ id: 'X' + i, mes: '2026-01', estado: 'G' }, { id: 'X' + i, mes: '2026-02', estado: i < 8 ? 'G' : 'A' }); const e = estimar(o); return Math.abs(e.P[0][0] - .8) < TOL && Math.abs(e.P[0][1] - .2) < TOL });
  t('Enero→marzo sin febrero no cuenta como transición', () => estimar([{ id: 'Z', mes: '2026-01', estado: 'G' }, { id: 'Z', mes: '2026-03', estado: 'G' }]).tot[0] === 0);
  t('Sin datos no se inventa la matriz', () => estimar([]).ok === false);
  t('Entradas inválidas generan mensajes', () => validar({ id: '', mes: '2026-13', dias: -1, causal: 'X' }, []).length >= 4);
  t('Se rechaza el mismo crédito en el mismo mes', () => validar({ id: 'A', mes: '2026-01', dias: 0, causal: '' }, [{ id: 'A', mes: '2026-01', estado: 'G' }]).length === 1);
  t('Un crédito castigado no vuelve a al día', () => validar({ id: 'A', mes: '2026-02', dias: 0, causal: '' }, [{ id: 'A', mes: '2026-01', estado: 'C' }]).length === 1);
  t('La matriz del docente es válida', () => validarMatriz(BASE).length === 0);
  t('Los datos se guardan y se recuperan', () => { localStorage.setItem('__t', '1'); const r = localStorage.getItem('__t') === '1'; localStorage.removeItem('__t'); return r });
  return T
}
/* ====== navegación ====== */
const NV = { inicio: ['🏠', 'Inicio'], gestion: ['✍️', 'Gestión de créditos'], consulta: ['🔎', 'Consulta de cartera'], matriz: ['🧮', 'Matriz'], individual: ['👤', 'Análisis individual'], cartera: ['🏦', 'Análisis de cartera'], proyecciones: ['📈', 'Proyecciones'], absorbentes: ['🎯', 'Estados absorbentes'], estrategia: ['🚀', 'Estrategia'], resultados: ['📊', 'Resultados'] };
const ORD = () => S.mod === 'def' ? ['inicio', 'matriz', 'individual', 'cartera', 'proyecciones', 'absorbentes', 'estrategia', 'resultados'] : Object.keys(NV);
function render(anim) {
  const n = S.v, V = VIEW[n], el = $('#vista'); let h = msgH();
  if (n !== 'inicio') h = '<h2>' + V.t + '</h2><p class="sub">' + V.s() + '</p>' + h;
  if (V.m && !PM()) h += vacio(); else h += V.c();
  el.innerHTML = h;
  if (anim) { el.classList.remove('vin'); void el.offsetWidth; el.classList.add('vin'); const w = $('#swp'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go') }
  $('#nb').innerHTML = ORD().map(k => `<button class="${k == n ? 'on' : ''}" onclick="ir('${k}')" aria-label="${NV[k][1]}"><span>${NV[k][0]}</span><em>${NV[k][1]}</em></button>`).join('');
  $('#seg').dataset.m = S.mod; const e = EST(); $('#mchip').textContent = S.mod === 'def' ? 'Matriz del docente' : (e.ok ? 'Matriz estimada · ' + (e.tot[0] + e.tot[1]) + ' transiciones' : 'Sin datos suficientes'); moveInd()
}
function moveInd() { const b = $('#nb .on'), i = $('#ind'); if (!b) return; i.style.width = b.offsetWidth + 'px'; i.style.height = b.offsetHeight + 'px'; const n = $('#nb'); i.style.transform = `translate(${b.offsetLeft + n.offsetLeft}px,${b.offsetTop + n.offsetTop}px)` }
const rr = () => render(false), ir = n => { S.v = n; render(true) };
function setMod(m) { if (S.mod === m) return; S.mod = m; S.dist = m === 'csv' ? 'reg' : 'mixta'; S.cli = ''; S.mes = undefined; save(); if (!ORD().includes(S.v)) S.v = 'inicio'; render(true) }
window.addEventListener('resize', moveInd); if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInd);
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  document.addEventListener('mousemove', e => { const c = e.target.closest && e.target.closest('.tilt'); if (!c || c._r) return; c._r = requestAnimationFrame(() => { c._r = 0; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg)` }) });
  document.addEventListener('mouseout', e => { const c = e.target.closest && e.target.closest('.tilt'); if (c && !c.contains(e.relatedTarget)) c.style.transform = '' })
}
/* ====== inicio ====== */
obs = ld(KO, []); esc = ld(KE, []); S.mod = ld(KM, 'def') === 'csv' ? 'csv' : 'def'; if (S.mod === 'csv') S.dist = 'reg';
render(true);
