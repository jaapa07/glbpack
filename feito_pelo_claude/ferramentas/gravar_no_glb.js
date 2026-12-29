// Grava movimentos dentro do GLB de um personagem que já tem esqueleto. Funciona no navegador e no Node.
//
//   import { gravarMovimentos } from './gravar_no_glb.js';
//   const { glb, nomes } = gravarMovimentos(THREE, bytesDoPersonagem, bytesDosMovimentos);
//
// Malha, texturas e movimentos que o personagem já tinha passam iguais para o arquivo novo.

import { calcularMovimentos } from './inserir_movimentos.js';

const TIPO = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const NUMERO = { 5120: [Int8Array, 127], 5121: [Uint8Array, 255], 5122: [Int16Array, 32767], 5123: [Uint16Array, 65535], 5125: [Uint32Array, 1], 5126: [Float32Array, 1] };
const JSON_ = 0x4e4f534a, BIN = 0x004e4942;

function abrir(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 20 || v.getUint32(0, true) !== 0x46546c67) throw new Error('Esse arquivo não é um GLB.');
  let js, bin = new Uint8Array(0);
  for (let i = 12; i + 8 <= bytes.length;) {
    const n = v.getUint32(i, true), tipo = v.getUint32(i + 4, true), parte = bytes.subarray(i + 8, i + 8 + n);
    if (tipo === JSON_) js = JSON.parse(new TextDecoder().decode(parte)); else if (tipo === BIN) bin = parte;
    i += 8 + n;
  }
  return { js, bin };
}

function ler({ js, bin }, i) {
  const a = js.accessors[i], n = TIPO[a.type], [Tipo, max] = NUMERO[a.componentType], v = js.bufferViews[a.bufferView];
  const t = Tipo.BYTES_PER_ELEMENT, passo = v.byteStride || n * t, ini = bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0), o = new Float32Array(a.count * n);
  for (let k = 0; k < a.count; k++) {
    new Tipo(bin.buffer.slice(ini + k * passo, ini + k * passo + n * t)).forEach((x, c) => { o[k * n + c] = a.normalized ? Math.max(x / max, -1) : x; });
  }
  return o;
}

/** Monta só os ossos e os movimentos do GLB, sem malha nem textura. */
function montar(THREE, glb, comMovimentos) {
  const { js } = glb, juntas = new Set((js.skins || []).flatMap(s => s.joints)), cena = new THREE.Group();
  const nos = js.nodes.map((n, i) => {
    const o = juntas.has(i) ? new THREE.Bone() : new THREE.Object3D();
    o.name = n.name || ''; o.userData.no = i;
    if (n.matrix) new THREE.Matrix4().fromArray(n.matrix).decompose(o.position, o.quaternion, o.scale);
    if (n.translation) o.position.fromArray(n.translation);
    if (n.rotation) o.quaternion.fromArray(n.rotation);
    if (n.scale) o.scale.fromArray(n.scale);
    return o;
  });
  js.nodes.forEach((n, i) => (n.children || []).forEach(c => nos[i].add(nos[c])));
  js.scenes[js.scene || 0].nodes.forEach(i => cena.add(nos[i]));
  const animations = !comMovimentos ? [] : (js.animations || []).map((a, k) => {
    const clipe = new THREE.AnimationClip(a.name || 'movimento_' + k, -1, a.channels.filter(c => /^(rotation|translation|scale)$/.test(c.target.path)).map(c => {
      const s = a.samplers[c.sampler], giro = c.target.path === 'rotation', n = giro ? 4 : 3, tempos = ler(glb, s.input);
      let v = ler(glb, s.output);
      if (s.interpolation === 'CUBICSPLINE') v = Float32Array.from({ length: tempos.length * n }, (_, i) => v[(Math.floor(i / n) * 3 + 1) * n + i % n]);
      const nome = nos[c.target.node].uuid + { rotation: '.quaternion', translation: '.position', scale: '.scale' }[c.target.path];
      return new (giro ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack)(nome, tempos, v);
    }));
    clipe.userData = a.extras || {};
    return clipe;
  });
  return { scene: cena, animations };
}

/**
 * `personagem` e `movimentos` são os bytes dos dois GLB (Uint8Array).
 * Opções: prefixo = texto na frente do nome quando o personagem já tem um movimento com o mesmo nome; nomes e dedos como em inserirMovimentos.
 * Devolve { glb, nomes }: os bytes do arquivo novo e os nomes que os movimentos ganharam nele.
 */
export function gravarMovimentos(THREE, personagem, movimentos, { prefixo = 'luta_', ...opcoes } = {}) {
  const alvo = abrir(personagem), { js } = alvo;
  if (!js.skins?.length) throw new Error('Esse personagem não tem esqueleto. Coloque um esqueleto nele antes.');
  const novos = calcularMovimentos(THREE, montar(THREE, alvo, false).scene, montar(THREE, abrir(movimentos), true), opcoes);

  const partes = [alvo.bin.subarray(0, js.buffers[0].byteLength)];
  let fim = partes[0].length;
  const juntar = b => { partes.push(b); fim += b.length; }, alinhar = () => { if (fim % 4) juntar(new Uint8Array(4 - fim % 4)); };
  const guardar = (dados, type, { limites = false, normalized = false } = {}) => {
    alinhar();
    const b = new Uint8Array(dados.buffer, dados.byteOffset, dados.byteLength), a = { bufferView: js.bufferViews.length, componentType: dados instanceof Int16Array ? 5122 : 5126, count: dados.length / TIPO[type], type };
    if (normalized) a.normalized = true;
    if (limites) { a.min = [Math.min(...dados)]; a.max = [Math.max(...dados)]; }
    js.bufferViews.push({ buffer: 0, byteOffset: fim, byteLength: b.length });
    juntar(b);
    return js.accessors.push(a) - 1;
  };
  const ocupados = new Set((js.animations ||= []).map(a => a.name)), tempo = new Map(), nomes = [];
  for (const { nome, dados, trilhas } of novos) {
    const samplers = [], channels = [];
    const canal = (t, path, output) => {
      if (!tempo.has(t.tempos)) tempo.set(t.tempos, guardar(Float32Array.from(t.tempos), 'SCALAR', { limites: true }));
      channels.push({ sampler: samplers.push({ input: tempo.get(t.tempos), output, interpolation: 'LINEAR' }) - 1, target: { node: t.osso.userData.no, path } });
    };
    for (const t of trilhas) {
      canal(t, 'rotation', guardar(Int16Array.from(t.giros, x => Math.round(Math.max(-1, Math.min(1, x)) * 32767)), 'VEC4', { normalized: true }));
      if (t.posicoes) canal(t, 'translation', guardar(t.posicoes, 'VEC3'));
    }
    let name = nome;
    while (ocupados.has(name)) name = prefixo + name;
    ocupados.add(name); nomes.push(name);
    js.animations.push({ name, samplers, channels, ...(Object.keys(dados).length ? { extras: dados } : {}) });
  }
  alinhar();
  js.buffers[0].byteLength = fim;
  let texto = new TextEncoder().encode(JSON.stringify(js));
  texto = new TextEncoder().encode(JSON.stringify(js) + ' '.repeat((4 - texto.length % 4) % 4));
  const glb = new Uint8Array(28 + texto.length + fim), v = new DataView(glb.buffer);
  [0x46546c67, 2, glb.length, texto.length, JSON_].forEach((x, i) => v.setUint32(i * 4, x, true));
  glb.set(texto, 20);
  v.setUint32(20 + texto.length, fim, true); v.setUint32(24 + texto.length, BIN, true);
  let i = 28 + texto.length;
  for (const p of partes) { glb.set(p, i); i += p.length; }
  return { glb, nomes };
}
