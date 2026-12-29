// Grava movimentos dentro do GLB de um personagem que já tem esqueleto. O arquivo novo abre em qualquer jogo ou programa.
//
//   npm install
//   node inserir_no_glb.mjs personagem.glb ../animacoes/luta.glb personagem_com_luta.glb
//
// O personagem original não é alterado.

import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import * as THREE from 'three';
import { gravarMovimentos } from './gravar_no_glb.js';

const [, , personagem, movimentos, saida] = process.argv;
if (!saida) {
  console.log('Uso: node inserir_no_glb.mjs personagem.glb movimentos.glb saida.glb');
  process.exit(1);
}
try {
  const { glb, nomes } = gravarMovimentos(THREE, readFileSync(personagem), readFileSync(movimentos), { prefixo: basename(movimentos, '.glb') + '_' });
  writeFileSync(saida, glb);
  console.log(`${basename(saida)}: ${nomes.length} movimentos inseridos (${nomes.join(', ')})`);
} catch (e) {
  console.error('Não deu certo: ' + e.message);
  process.exit(1);
}
