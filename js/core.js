/* NÚCLEO MATEMÁTICO (sin HTML). Orden obligatorio de estados: G, A, C, P */
const E = ['G', 'A', 'C', 'P'];
const BASE = [[.82, .08, .03, .07], [.32, .40, .18, .10], [0, 0, 1, 0], [0, 0, 0, 1]];
const TOL = 1e-9; // tolerancia numérica documentada para todas las comprobaciones
const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
const ident = n => [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => +(i == j)));
const pot = (P, h) => { let R = ident(P.length); for (let i = 0; i < h; i++)R = mul(R, P); return R };      // P^h
const vmul = (v, P) => P[0].map((_, j) => v.reduce((s, x, i) => s + x * P[i][j], 0));                    // v·P
const proy = (v0, P, h) => { const o = [v0]; for (let i = 0; i < h; i++)o.push(vmul(o[i], P)); return o };  // v_0..v_h
function absorb(P) { // P=[Q R;0 I]; N=(I-Q)^-1; B=NR; t=N·1
    const Q = [[P[0][0], P[0][1]], [P[1][0], P[1][1]]], R = [[P[0][2], P[0][3]], [P[1][2], P[1][3]]];
    const a = 1 - Q[0][0], b = -Q[0][1], c = -Q[1][0], d = 1 - Q[1][1], det = a * d - b * c; if (!(det > 1e-9)) return null;
    const N = [[d / det, -b / det], [-c / det, a / det]]; return { Q, R, N, B: mul(N, R), t: N.map(r => r[0] + r[1]), det }
}
function modif(P, i, j, k, x) { const M = P.map(r => [...r]); M[i][j] -= x / 100; M[i][k] += x / 100; return M } // traslada x pp de j a k
const idx = m => { const [a, b] = m.split('-'); return +a * 12 + +b };
function estimar(obs) { // n_ij y p_ij=n_ij/Σn_ik, solo meses consecutivos
    const n = [0, 1, 2, 3].map(() => [0, 0, 0, 0]), g = {}; obs.forEach(o => (g[o.id] = g[o.id] || []).push(o));
    for (const id in g) {
        const a = g[id].sort((x, y) => idx(x.mes) - idx(y.mes));
        for (let i = 1; i < a.length; i++)if (idx(a[i].mes) - idx(a[i - 1].mes) === 1) n[E.indexOf(a[i - 1].estado)][E.indexOf(a[i].estado)]++
    }
    const tot = n.map(r => r.reduce((a, b) => a + b, 0));
    const P = n.map((r, i) => i > 1 ? E.map((_, j) => +(i == j)) : tot[i] ? r.map(x => x / tot[i]) : [0, 0, 0, 0]);
    return { n, P, tot, ok: tot[0] > 0 && tot[1] > 0 && absorb(P) !== null, orig: n.map((_, i) => i > 1 ? 'absorbente (p=1)' : tot[i] ? 'historial' : 'pendiente (sin transiciones: no se inventa)') }
}
function validarMatriz(P) {
    const e = []; if (P.length !== 4 || P.some(r => r.length !== 4)) e.push('La matriz debe ser 4×4.');
    P.forEach((r, i) => { if (r.some(x => x < -TOL || x > 1 + TOL)) e.push('Fila ' + E[i] + ': probabilidades fuera de [0,1].'); if (Math.abs(r.reduce((a, b) => a + b, 0) - 1) > TOL) e.push('Fila ' + E[i] + ' no suma 1.') });
    if (P[2][2] !== 1 || P[3][3] !== 1) e.push('C y P deben ser absorbentes.'); return e
}
function validar(o, obs) {
    const e = [];
    if (!o.id) e.push('Escribe el identificador del crédito.');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(o.mes || '')) e.push('Mes inválido: usa el formato AAAA-MM.');
    if (!Number.isInteger(o.dias) || o.dias < 0) e.push('Los días de atraso deben ser un entero ≥ 0.');
    if (!['', 'C', 'P'].includes(o.causal)) e.push('Causal de cierre: C, P o vacío.');
    if (obs.some(x => x.id === o.id && x.mes === o.mes)) e.push('Ya existe una observación de ' + o.id + ' en ' + o.mes + '.');
    if (!e.length) {
        const est = o.causal || (o.dias > 0 ? 'A' : 'G');
        if (obs.some(x => x.id === o.id && idx(x.mes) < idx(o.mes) && (x.estado === 'C' || x.estado === 'P') && x.estado !== est)) e.push('El crédito ' + o.id + ' ya estaba cerrado (C/P); no puede cambiar de estado en el mismo ciclo.')
    }
    return e
}
