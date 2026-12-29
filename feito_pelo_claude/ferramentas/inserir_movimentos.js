// Põe os movimentos de um GLB em outro personagem que já tem esqueleto (three.js).
//
//   import { inserirMovimentos } from './inserir_movimentos.js';
//   const luta = await loader.loadAsync('feito_pelo_claude/animacoes/luta.glb');
//   personagem.animations.push(...inserirMovimentos(THREE, personagem.scene, luta));
//
// Chame logo depois de carregar, com o personagem ainda parado na pose original.
// Reconhece os nomes de osso do Unreal, Mixamo, Unity/VRM, Blender (Rigify), 3ds Max (Biped), Character Creator, Tripo e Meshy.
// O tamanho, a pose original (braços em T ou em A) e a direção para onde ele olha são ajustados sozinhos.

const PARTES = [
  ['root', /^root$/], ['pelvis', /^(pelvis|hips?)$/], ['neck_01', /^neck(twist)?0?1?$/], ['head', /^head$/],
  ['clavicle', /^(clavicle|shoulder|collar)$/], ['upperarm', /^(upperarm|uparm|arm|shldr|shldrbend)$/],
  ['lowerarm', /^(lowerarm|forearm|forearmbend)$/], ['hand', /^(hand|wrist)$/],
  ['thigh', /^(thigh|thighbend|upleg|upperleg)$/], ['calf', /^(calf|leg|lowerleg|shin)$/],
  ['foot', /^(foot|ankle)$/], ['ball', /^(ball|toe|toes|toebase|toe0)$/],
];
const DEDOS = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const TRECHO = { metacarpal: 1, proximal: 1, intermediate: 2, distal: 3 };

/** Diz que parte do corpo é um osso, pelo nome: 'upperarm_l', 'index_02_r', 'spine'... ou null. */
export function parteDoCorpo(nome) {
  if (/(half|leaf|end|roll|socket|ik|pole|ctrl|target|nub)([^a-z]|$)/i.test(nome)) return null;
  const pedacos = nome.replace(/^.*[:|]/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase().split(/[^a-z0-9]+/).filter(p => p && !/^(mixamorig\d*|def|org|bip\d*|cc|base|j|c|valvebiped|armature)$/.test(p));
  const lado = pedacos.some(p => p === 'l' || p === 'left') ? '_l' : pedacos.some(p => p === 'r' || p === 'right') ? '_r' : '';
  const p = pedacos.filter(x => !/^(l|r|left|right)$/.test(x)).join('');
  if (/^(spine|chest|upperchest|abdomen|waist)/.test(p)) return 'spine';
  const biped = p.match(/^finger(\d)(\d?)$/);
  if (biped && lado) return `${DEDOS[+biped[1]]}_0${biped[2] ? +biped[2] + 1 : 1}${lado}`;
  const dedo = p.match(/(thumb|index|middle|mid|ring|pinky|little)(?:finger)?0?([123]|metacarpal|proximal|intermediate|distal)$/);
  if (dedo && lado) {
    const d = { little: 'pinky', mid: 'middle' }[dedo[1]] || dedo[1];
    if (d !== 'thumb' && dedo[2] === 'metacarpal') return null;
    return `${d}_0${d === 'thumb' && dedo[2] === 'proximal' ? 2 : TRECHO[dedo[2]] || dedo[2]}${lado}`;
  }
  if (/twist/.test(p) && !/^neck/.test(p)) return null;
  const achou = PARTES.find(([, r]) => r.test(p));
  if (!achou) return null;
  const doMeio = /^(root|pelvis|neck_01|head)$/.test(achou[0]);
  return doMeio === !lado ? achou[0] + lado : null;
}

/** Ossos do modelo por parte do corpo, com a posição e a rotação de repouso medidas a partir da raiz dele. */
function medir(THREE, raiz) {
  raiz.updateWorldMatrix(true, true);
  const inv = raiz.matrixWorld.clone().invert(), partes = {}, coluna = [], meias = [];
  const repouso = o => {
    const m = inv.clone().multiply(o.matrixWorld), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    m.decompose(p, q, s);
    return { osso: o, m, p, q };
  };
  raiz.traverse(o => {
    if (!o.isBone && !/^root$/i.test(o.name)) return;
    const meia = o.name.match(/^(.+)_half(_[lr])$/);
    if (meia) { meias.push([meia[1] + meia[2], o]); return; }
    const parte = parteDoCorpo(o.name);
    if (parte === 'spine') coluna.push(repouso(o));
    else if (parte && !partes[parte]) partes[parte] = repouso(o);
  });
  // Rigify chama a coluna inteira de spine: o primeiro osso é o quadril e os que passam dos braços são pescoço e cabeça
  if (!partes.pelvis && coluna.length > 2) partes.pelvis = coluna.shift();
  if (!partes.head && partes.upperarm_l) {
    const acima = o => { for (let k = coluna.length - 1; k >= 0; k--) { let p = o; while (p && p !== coluna[k].osso) p = p.parent; if (p) return k; } return -1; };
    const resto = coluna.splice(acima(partes.upperarm_l.osso) + 1);
    if (resto.length) partes.head = resto.pop();
    if (resto.length && !partes.neck_01) partes.neck_01 = resto[0];
  }
  return { partes, coluna, meias, repouso };
}

/**
 * Faz a conta: devolve, para cada movimento, { nome, duracao, dados, trilhas: [{ osso, tempos, giros, posicoes }] }.
 * Quem usa three.js deve chamar inserirMovimentos, logo abaixo.
 */
export function calcularMovimentos(THREE, destino, origem, { nomes = null, dedos = true } = {}) {
  const A = medir(THREE, origem.scene), B = medir(THREE, destino), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const falta = ['pelvis', 'head', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r'].filter(n => !B.partes[n] || !A.partes[n]);
  if (falta.length) throw new Error('não achei no esqueleto os ossos: ' + falta.join(', '));
  const giro = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
  const vai = (M, a, b) => M.partes[b].p.clone().sub(M.partes[a].p);
  // para onde cada um olha: a frente é perpendicular à linha do quadril
  const frente = M => { const e = vai(M, 'thigh_r', 'thigh_l'); return Math.atan2(-e.z, e.x); };
  const vira = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), frente(B) - frente(A)), desvira = vira.clone().invert();
  const perna = M => ['l', 'r'].reduce((s, l) => s + vai(M, 'thigh_' + l, 'calf_' + l).length() + vai(M, 'calf_' + l, 'foot_' + l).length(), 0);
  const escala = perna(B) / perna(A);

  // correção de cada osso: leva a pose original do destino para a pose original da origem
  const corrige = nome => {
    const lado = nome.slice(-2), de = { upperarm: 'lowerarm', lowerarm: 'hand', thigh: 'calf', calf: 'foot' }, base = nome.slice(0, -2);
    if (de[base] && B.partes[de[base] + lado] && A.partes[de[base] + lado]) return giro(vai(B, nome, de[base] + lado).applyQuaternion(desvira), vai(A, nome, de[base] + lado));
    if (base === 'hand') return corrige('lowerarm' + lado);
    if (/^(foot|ball)$/.test(base) && B.partes['ball' + lado] && A.partes['ball' + lado]) {      // o pé só gira no chão, para a sola continuar plana
      const b = vai(B, 'foot' + lado, 'ball' + lado).applyQuaternion(desvira), a = vai(A, 'foot' + lado, 'ball' + lado);
      return new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(a.x, a.z) - Math.atan2(b.x, b.z));
    }
    const dedo = base.match(/^(thumb|index|middle|ring|pinky)_0([123])$/);
    if (dedo) {
      const prox = `${dedo[1]}_0${Math.min(+dedo[2] + 1, 3)}${lado}`, ini = dedo[2] === '3' ? `${dedo[1]}_02${lado}` : nome;
      if (B.partes[prox] && A.partes[prox] && B.partes[ini] && A.partes[ini]) return giro(vai(B, ini, prox).applyQuaternion(desvira), vai(A, ini, prox));
    }
    return new THREE.Quaternion();
  };
  const alvo = [];                                                        // [osso do destino, de onde copiar, correção]
  for (const [nome, b] of Object.entries(B.partes)) {
    if (!A.partes[nome] || (!dedos && /_0[123]_[lr]$/.test(nome))) continue;
    alvo.push({ ...b, nome, de: [[A.partes[nome], 1]], c: vira.clone().multiply(corrige(nome)).multiply(desvira).multiply(b.q) });
  }
  B.coluna.forEach((b, k) => {                                            // colunas com mais ou menos vértebras dividem a curva
    const x = (k + 1) / B.coluna.length * A.coluna.length - 1, i = Math.max(0, Math.min(A.coluna.length - 1, Math.floor(x))), j = Math.min(i + 1, A.coluna.length - 1), f = Math.max(0, x - i);
    alvo.push({ ...b, nome: 'spine', de: [[A.coluna[i], 1 - f], [A.coluna[j], f]], c: b.q.clone() });
  });
  const fundo = o => { let n = 0; for (; o; o = o.parent) n++; return n; };
  alvo.sort((a, b) => fundo(a.osso) - fundo(b.osso));
  const porOsso = new Map(alvo.map(a => [a.osso, a]));
  for (const a of alvo) {
    a.pai = B.repouso(a.osso.parent);
    let o = a.osso.parent;
    while (o && o !== destino && !porOsso.has(o)) o = o.parent;
    a.acima = porOsso.get(o) || null;
    if (a.acima) { a.elo = a.acima.q.clone().invert().multiply(a.pai.q); a.eloM = a.acima.m.clone().invert().multiply(a.pai.m); }
    a.anda = a.nome === 'pelvis' || a.nome === 'root';
  }

  const mixer = new THREE.AnimationMixer(origem.scene), saida = [], inv = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), p = V(0, 0, 0), s = V(0, 0, 0), m = new THREE.Matrix4(), um = V(1, 1, 1);
  const ossos = new Set(alvo.flatMap(a => a.de.map(d => d[0])));
  for (const clipe of origem.animations) {
    if (nomes && !nomes.includes(clipe.name)) continue;
    const tempos = clipe.tracks.reduce((a, t) => t.times.length > a.length ? t.times : a, clipe.tracks[0].times), acao = mixer.clipAction(clipe).play();
    for (const a of alvo) { a.vq = new Float32Array(tempos.length * 4); a.vp = a.anda ? new Float32Array(tempos.length * 3) : null; }
    tempos.forEach((t, i) => {
      acao.time = Math.min(t, clipe.duration - 1e-6); mixer.update(0);
      origem.scene.updateMatrixWorld(true); inv.copy(origem.scene.matrixWorld).invert();
      for (const o of ossos) { o.mt = (o.mt || new THREE.Matrix4()).multiplyMatrices(inv, o.osso.matrixWorld); o.pt = o.pt || V(0, 0, 0); o.qt = o.qt || new THREE.Quaternion(); o.mt.decompose(o.pt, o.qt, s); }
      for (const a of alvo) {
        q.copy(a.de[0][0].qt).multiply(q2.copy(a.de[0][0].q).invert());
        if (a.de[1] && a.de[1][1] > 0) { const r = a.de[1][0]; q.slerp(r.qt.clone().multiply(q2.copy(r.q).invert()), a.de[1][1]); }
        a.wq = (a.wq || new THREE.Quaternion()).copy(vira).multiply(q).multiply(desvira).multiply(a.c);            // rotação no espaço do personagem
        const paiQ = a.acima ? q2.copy(a.acima.wq).multiply(a.elo) : q2.copy(a.pai.q);
        paiQ.invert().multiply(a.wq).normalize();
        if (i) { const k = i * 4 - 4, v = a.vq; if (paiQ.x * v[k] + paiQ.y * v[k + 1] + paiQ.z * v[k + 2] + paiQ.w * v[k + 3] < 0) paiQ.set(-paiQ.x, -paiQ.y, -paiQ.z, -paiQ.w); }
        paiQ.toArray(a.vq, i * 4);
        if (a.anda) {
          const o = a.de[0][0]; p.copy(o.pt).sub(o.p).multiplyScalar(escala).applyQuaternion(vira).add(a.p);
          a.wm = (a.wm || new THREE.Matrix4()).compose(p, a.wq, s.setFromMatrixScale(a.m));
          m.copy(a.acima && a.acima.wm ? m.multiplyMatrices(a.acima.wm, a.eloM) : a.pai.m).invert();
          p.applyMatrix4(m).toArray(a.vp, i * 3);
        }
      }
    });
    acao.stop();
    const trilhas = alvo.map(a => ({ osso: a.osso, tempos, giros: a.vq, posicoes: a.vp }));
    for (const [de, osso] of B.meias) {                                    // juntas de meia rotação dos lutadores do pacote
      const a = alvo.find(x => x.nome === de);
      if (!a) continue;
      const v = new Float32Array(a.vq.length), r = a.osso.quaternion;
      for (let i = 0; i < v.length; i += 4) q.fromArray(a.vq, i).slerp(r, .5).toArray(v, i);
      trilhas.push({ osso, tempos, giros: v, posicoes: null });
    }
    saida.push({ nome: clipe.name, duracao: clipe.duration, dados: { ...clipe.userData }, trilhas });
  }
  mixer.uncacheRoot(origem.scene);
  return saida;
}

/**
 * Cria, para `destino` (o Object3D do personagem), uma cópia dos movimentos de `origem` (o GLB carregado).
 * Opções: nomes = lista dos movimentos que quer; prefixo = texto na frente dos nomes, para não repetir os que o
 * personagem já tem; dedos = false para não mexer nos dedos.
 * Devolve uma lista de THREE.AnimationClip, com os mesmos dados em userData.
 */
export function inserirMovimentos(THREE, destino, origem, { prefixo = '', ...opcoes } = {}) {
  return calcularMovimentos(THREE, destino, origem, opcoes).map(({ nome, duracao, dados, trilhas }) => {
    const clipe = new THREE.AnimationClip(prefixo + nome, duracao, trilhas.flatMap(t => [
      new THREE.QuaternionKeyframeTrack(t.osso.name + '.quaternion', t.tempos, t.giros),
      ...(t.posicoes ? [new THREE.VectorKeyframeTrack(t.osso.name + '.position', t.tempos, t.posicoes)] : []),
    ]));
    clipe.userData = dados;
    return clipe.optimize();
  });
}
