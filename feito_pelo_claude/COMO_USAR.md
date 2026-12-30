# Como usar

Os GLB são glTF 2.0 comuns, sem compressão especial. Foram abertos e conferidos no three.js 0.188 e no Godot 4.4.1. Medidas e encaixes valem também para as peças de [`gratis_da_internet`](../gratis_da_internet).

- [three.js](#usar-no-threejs)
- [Godot 4](#usar-no-godot-4)
- [Medidas e encaixes](#medidas-e-encaixes)
- [Boné, viseira, gorro e capacete](#boné-viseira-gorro-e-capacete)
- [Dados de cada movimento](#dados-de-cada-movimento)
- [Movimentos](#movimentos)
- [Movimentos de luta](#movimentos-de-luta)
- [Pôr os movimentos em outro personagem](#pôr-os-movimentos-em-outro-personagem)
- [Rosto](#rosto)
- [Sprites](#sprites)

## Usar no three.js

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const [atleta, raquete] = await Promise.all([
  loader.loadAsync('feito_pelo_claude/leve/personagens/tenis/ten_regata.glb'),
  loader.loadAsync('feito_pelo_claude/leve/itens/tenis/raquete_azul.glb'),
]);
atleta.scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
atleta.scene.getObjectByName('socket_hand_r').add(raquete.scene);
scene.add(atleta.scene);

const mixer = new THREE.AnimationMixer(atleta.scene);
let atual;
function tocar(nome) {
  const clipe = THREE.AnimationClip.findByName(atleta.animations, nome);
  const acao = mixer.clipAction(clipe).reset();
  acao.setLoop(clipe.userData.loop ? THREE.LoopRepeat : THREE.LoopOnce);
  acao.clampWhenFinished = true;
  acao.play();
  if (atual) acao.crossFadeFrom(atual, 0.15);
  atual = acao;
}
tocar('ready');
// a cada quadro: mixer.update(segundosDesdeOUltimoQuadro)
```

Para pôr o mesmo atleta várias vezes em cena, copie com `SkeletonUtils.clone(atleta.scene)`, de `three/addons/utils/SkeletonUtils.js`.

## Usar no Godot 4

Copie a pasta `feito_pelo_claude` para dentro do projeto e espere a importação terminar.

```gdscript
extends Node3D

const ATLETA := preload("res://feito_pelo_claude/leve/personagens/tenis/ten_regata.glb")
const RAQUETE := preload("res://feito_pelo_claude/leve/itens/tenis/raquete_azul.glb")
var anim: AnimationPlayer

func _ready() -> void:
	var atleta: Node3D = ATLETA.instantiate()
	add_child(atleta)
	anim = atleta.find_child("AnimationPlayer")
	prender(atleta, "socket_hand_r", RAQUETE.instantiate())
	tocar("ready", true)

func prender(atleta: Node3D, encaixe: String, objeto: Node3D) -> void:
	var osso := BoneAttachment3D.new()
	osso.bone_name = encaixe
	atleta.find_child("Skeleton3D").add_child(osso)
	osso.add_child(objeto)

func tocar(nome: String, repete := false) -> void:
	anim.get_animation(nome).loop_mode = Animation.LOOP_LINEAR if repete else Animation.LOOP_NONE
	anim.play(nome, 0.15)
```

Os atletas olham para +Z. Para virar um deles para um ponto, use `atleta.look_at(ponto, Vector3.UP, true)`.

O Godot importa os movimentos com 30 quadros por segundo. Para um soco ou um chute bater no instante certo, use 60: em Project Settings, aba Import Defaults, escolha Scene e mude Animation > FPS. Depois importe os arquivos de novo.

## Medidas e encaixes

- 1 unidade é 1 metro. +Y é para cima.
- Todo personagem olha para +Z. A esquerda dele é +X.
- Skate e prancha apontam o bico para +Z.
- A origem fica no chão, no centro. Na raquete, fica no meio do cabo. Em bonés e capacetes, fica no ponto `socket_head`. Nos óculos, entre os olhos.
- Pistas, quadras e campo ficam com o piso em y = 0.

Cada atleta tem cinco pontos de encaixe no esqueleto:

| Osso | Para prender |
|---|---|
| `socket_hand_r`, `socket_hand_l` | raquete ou outro objeto na mão |
| `socket_head` | boné, viseira, gorro, capacete |
| `socket_board` | skate ou prancha; acompanha as manobras, solta na queda e vai para a mão quando ele anda a pé |
| `socket_ball` | bola; faz a trajetória do chute, do golpe ou da defesa. No movimento de levantar a taça, prenda a taça aqui |

Todos os atletas usam os mesmos ossos, com nomes do Unreal. Por isso um movimento de um atleta toca em qualquer outro: o jogador de futebol pode sacar ou andar de skate. Entre atletas de alturas diferentes, o pé pode ficar 1 a 2 cm fora do chão. Num movimento emprestado, a expressão do rosto pode não vir junto; o three.js mostra um aviso no console, sem efeito no jogo.

A pasta `animacoes/` tem os mesmos movimentos sem ninguém, só com os ossos: um arquivo por esporte. Serve para usar em outro personagem com esqueleto do Unreal ou para carregar os movimentos uma vez só.

### Boné, viseira, gorro e capacete

Prenda a peça em `socket_head`: ela já vem no lugar e no tamanho certos. Ligue também a forma `hat`, que abaixa o cabelo por baixo dela. Como os movimentos comandam o rosto, aplique o valor depois de cada quadro:

```js
// three.js
const bone = await loader.loadAsync('gratis_da_internet/itens/tenis/bone.glb');
atleta.scene.getObjectByName('socket_head').add(bone.scene);
// a cada quadro, depois de mixer.update(dt):
atleta.scene.traverse(m => { if (m.morphTargetDictionary) m.morphTargetInfluences[m.morphTargetDictionary.hat] = 1; });
```

```gdscript
# Godot
prender(atleta, "socket_head", load("res://gratis_da_internet/itens/tenis/bone.glb").instantiate())
for m: MeshInstance3D in atleta.find_children("*", "MeshInstance3D"):
	if m.find_blend_shape_by_name("hat") >= 0:
		m.set("blend_shapes/hat", 1.0)
		anim.mixer_applied.connect(func(): m.set("blend_shapes/hat", 1.0))
```

`ska_bone`, `ten_voleio`, `nev_oliva` e `nev_corrida` já usam boné, viseira, gorro e capacete no próprio modelo.

### Dados de cada movimento

Em `pacote.json`, e também dentro do próprio GLB, cada movimento traz os números que o jogo precisa. Tempos em segundos, distâncias em metros.

| Campo | O que diz |
|---|---|
| `repete` | se o movimento roda em ciclo (dentro do GLB, chama-se `loop`) |
| `contato` | instante em que o pé, a mão ou a raquete toca a bola; no skate e no snow, o toque no chão |
| `ponto_contato` | onde a bola está nesse instante, a partir dos pés do atleta |
| `solta_bola` | instante em que a bola sai da mão |
| `velocidade` | velocidade para mover o atleta sem o pé escorregar, em m/s |
| `deslocamento` | quanto o osso `root` anda no movimento inteiro |
| `decolagem`, `pop`, `apice`, `pouso` | instantes do salto |
| `altura` | altura do salto, que já está no osso `root` |
| `altura_sugerida` | movimentos só de voo do snow, como `grab`, `spin` e `flip`: ficam no nível do chão, e o jogo sobe o atleta mais ou menos essa altura |
| `giro`, `inclinacao` | nas curvas, graus por segundo e graus de inclinação |
| `golpes`, `pontos_golpes` | no ataque de luta, o instante e o lugar do jab, do direto e do chute |
| `guarda_de`, `guarda_ate` | na defesa, entre quais instantes os braços protegem. `contato` é quando ele absorve o golpe, e `abre`, quando solta a guarda |
| `carrega_de`, `solta_poder`, `poder_ate` | no poder, começo da carga, disparo e fim do disparo |
| `ponto_poder` | o ponto entre as mãos de onde o poder sai |
| `passos` | instantes em que um pé pisa no chão, para o som |

## Movimentos

**Luta:** `idle`, `attack`, `defend`, `power`.

**Futebol:** `idle`, `idle_olhar`, `walk`, `jog`, `run`, `sprint`, `strafe_left`, `strafe_right`, `run_back`, `shot`, `shot_left`, `penalty_kick`, `pass_short`, `pass_lob`, `volley`, `bicycle_kick`, `header`, `chest_control`, `juggle`, `knee_juggle`, `slide_tackle`, `throw_in`, `fall_hit`, `get_up`, `hands_on_hips`, `protest`, `hands_on_head`, `sad`, `clap`, `wave`, `celebrate`, `celebrate_fist`, `celebrate_point_sky`, `celebrate_knee_slide`, `celebrate_flip`, `celebrate_cartwheel`, `celebrate_dance`, `celebrate_trophy`, `gk_idle`, `gk_side_left`, `gk_side_right`, `gk_dive_left`, `gk_dive_right`, `gk_catch`, `gk_hold`, `gk_throw`, `gk_drop_kick`.

**Tênis:** `idle`, `ready`, `split_step`, `walk`, `jog`, `run`, `sprint`, `strafe_left`, `strafe_right`, `run_back`, `forehand`, `backhand`, `slice`, `volley_fh`, `volley_bh`, `lunge_fh`, `lunge_bh`, `bounce_ball`, `serve`, `smash`, `fist_pump`, `cheer`, `frustrated`, `sad`, `wave`, `clap`, `trophy`.

**Skate:** `idle`, `walk`, `run`, `push`, `ride`, `crouch`, `ollie`, `kickflip`, `shove_it`, `grind_5050`, `manual`, `turn_left`, `turn_right`, `grab`, `air`, `brake`, `fall`, `get_up`, `victory`.

**Snow:** `walk`, `run`, `idle`, `glide`, `carveLeft`, `carveRight`, `brake`, `tuck`, `jumpCharge`, `takeoff`, `airIdle`, `grab`, `spin`, `flip`, `landSoft`, `landHard`, `grind`, `push`, `hit`, `fall`, `recover`, `victory`, `defeat`, `liftIdle`, `liftEnter`, `liftExit`, `jump360`, `jumpFlip`, `jumpGrab`.

O `pacote.json` traz o nome em português de cada um, a duração e se o movimento roda em ciclo.

## Movimentos de luta

Os dez lutadores de [`personagens_anime/animados`](../personagens_anime/animados) e [`personagens_chibi/animados`](../personagens_chibi/animados) têm quatro movimentos: `idle` (parado em guarda), `attack` (jab, direto e chute), `defend` (defesa) e `power` (soltar poder). Todos começam e terminam na mesma pose, então emendam um no outro sem pulo.

```js
// three.js
const lutador = await loader.loadAsync('personagens_chibi/animados/chibi_serpente.glb');
lutador.scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
scene.add(lutador.scene);

const mixer = new THREE.AnimationMixer(lutador.scene);
const acao = nome => mixer.clipAction(THREE.AnimationClip.findByName(lutador.animations, nome));
let atual = acao('idle').play();

function golpear(nome) {                          // 'attack', 'defend' ou 'power'
  if (atual !== acao('idle')) return;             // espera o golpe anterior acabar
  const golpe = acao(nome).reset().setLoop(THREE.LoopOnce);
  golpe.clampWhenFinished = true;
  atual = golpe.crossFadeFrom(atual, 0.08).play();
}
mixer.addEventListener('finished', () => {        // acabou o golpe: volta para a guarda
  atual = acao('idle').reset().crossFadeFrom(atual, 0.15).play();
});
// a cada quadro: mixer.update(segundosDesdeOUltimoQuadro)
```

O instante e o lugar de cada golpe vêm dentro do arquivo. O ponto é medido a partir dos pés do lutador:

```js
const { golpes, pontos_golpes } = THREE.AnimationClip.findByName(lutador.animations, 'attack').userData;
// golpes = [0.215, 0.45, 0.775] segundos: jab, direto e chute
const ondeAcerta = lutador.scene.localToWorld(new THREE.Vector3(...pontos_golpes[0]));
```

No Godot, carregue o arquivo como os atletas e use a mesma função `tocar`: `tocar("idle", true)`, `tocar("attack")`.

### Os 61 movimentos do Guerreiro sombrio

[`guerreiro_sombrio.glb`](../personagens_anime/animados/guerreiro_sombrio.glb) tem os quatro movimentos acima e mais 57: socos, chutes, corrida, pulos, esquivas, quedas e comemoração. A lista completa está em [Movimentos](animacoes/README.md#luta-guerreiro-sombrio). Para usar em outro personagem, pegue [`luta_sombrio.glb`](animacoes/luta_sombrio.glb).

Os quatro de antes emendam sem pulo porque começam e terminam na mesma pose. Os novos não: troque de um para outro com uma passagem de 0,1 a 0,2 segundo (`crossFadeFrom`).

Nos movimentos que saem do lugar, o personagem fica parado e o caminho vem nos dados, em metros, um número a cada 1/60 de segundo: `curva_avanco` (para a frente), `curva_lado` (para a esquerda dele) e `curva_altura` (nos pulos). Assim o jogo decide se ele anda ou não:

```js
const { curva_avanco, curva_lado, curva_altura } = clipe.userData;
const i = Math.min(Math.round(acao.time * 60), Math.round(clipe.duration * 60));
lutador.scene.position.set(x0 + (curva_lado?.[i] ?? 0), curva_altura?.[i] ?? 0, z0 + (curva_avanco?.[i] ?? 0));  // olhando para +Z
```

Num personagem de outro tamanho, multiplique esses números pela altura dele dividida por 1,92. Nos golpes, `ossos_golpes` diz qual mão, pé ou joelho acerta em cada instante de `golpes`. Em `pacote.json`, `avanco`, `lado` e `altura_sugerida` trazem só o total de cada curva.

## Pôr os movimentos em outro personagem

O personagem precisa ter esqueleto. São reconhecidos os nomes de osso do Unreal, Mixamo, Unity/VRM, Blender (Rigify), 3ds Max (Biped), Character Creator, Tripo e Meshy. O tamanho, a pose original (braços em T ou em A) e a direção para onde ele olha são acertados sozinhos.

### No three.js

Chame logo depois de carregar, antes de tocar qualquer movimento nele:

```js
import { inserirMovimentos } from './feito_pelo_claude/ferramentas/inserir_movimentos.js';

const heroi = await loader.loadAsync('meu_personagem.glb');
const luta = await loader.loadAsync('feito_pelo_claude/animacoes/luta.glb');
heroi.animations.push(...inserirMovimentos(THREE, heroi.scene, luta));
```

Se ele já tiver um movimento com o mesmo nome, como `idle`, ponha um texto na frente dos novos: `inserirMovimentos(THREE, heroi.scene, luta, { prefixo: 'luta_' })`.

Funciona com qualquer arquivo da pasta `animacoes/`. Os lutadores, por exemplo, podem andar, correr e comemorar com os movimentos do futebol:

```js
const futebol = await loader.loadAsync('feito_pelo_claude/animacoes/futebol.glb');
lutador.animations.push(...inserirMovimentos(THREE, lutador.scene, futebol, { nomes: ['walk', 'run', 'celebrate'] }));
```

### Gravar dentro do GLB

Serve para qualquer programa que abra GLB. Foi testado no Godot e no Blender. Precisa do [Node.js](https://nodejs.org).

```bash
cd feito_pelo_claude/ferramentas
npm install
node inserir_no_glb.mjs meu_personagem.glb ../animacoes/luta.glb meu_personagem_com_luta.glb
```

O arquivo original não muda. Se o personagem já tiver um movimento com o mesmo nome, o novo entra com o nome do arquivo na frente, como `luta_idle`.

### Entre os atletas, no Godot

Os atletas usam o mesmo esqueleto de `animacoes/`, então basta copiar a lista de movimentos:

```gdscript
func emprestar(atleta: Node3D, arquivo: String, nome: String) -> void:
	var de: Node3D = load(arquivo).instantiate()
	var origem: AnimationPlayer = de.find_child("AnimationPlayer")
	var destino: AnimationPlayer = atleta.find_child("AnimationPlayer")
	var esqueleto := destino.get_node(destino.root_node).get_path_to(atleta.find_child("Skeleton3D"))
	var lista := AnimationLibrary.new()
	for m in origem.get_animation_list():
		var a: Animation = origem.get_animation(m).duplicate()
		for i in a.get_track_count():
			a.track_set_path(i, "%s:%s" % [esqueleto, a.track_get_path(i).get_concatenated_subnames()])
		lista.add_animation(m, a)
	destino.add_animation_library(nome, lista)
	de.free()

# emprestar(atleta, "res://feito_pelo_claude/animacoes/luta.glb", "luta")
# tocar("luta/attack")
```

### Cuidados

- Em personagem de cabeça grande e braço curto, use `luta_chibi.glb` no lugar de `luta.glb`. Assim a mão não entra no rosto.
- `luta_sombrio.glb` não mexe nos dedos: se o seu personagem tem dedos, a mão fica como veio no arquivo dele.
- Personagem sem esqueleto não aceita movimento. É preciso fazer o rig antes, no Blender ou no Mixamo, por exemplo.
- Capa, casaco e cabelo só balançam nos lutadores da pasta `animados`. Em outro personagem, essas partes acompanham o corpo.

## Rosto

Todo personagem tem 7 expressões no rosto, com força de 0 a 1:

| Nome | Expressão |
|---|---|
| `blink` | olhos fechados |
| `smile` | sorriso |
| `jawOpen` | boca aberta |
| `shout` | grito |
| `effort` | esforço |
| `sad` | tristeza |
| `browUp` | sobrancelhas para cima |

Quase todos os movimentos já usam o rosto: os atletas piscam, fazem força no chute e no saque e sorriem na comemoração. Para escolher a expressão pelo jogo, aplique o valor depois do movimento:

```js
// three.js, a cada quadro
mixer.update(dt);
atleta.scene.traverse(m => { if (m.morphTargetDictionary) m.morphTargetInfluences[m.morphTargetDictionary.smile] = 0.8; });
```

```gdscript
# Godot
for m: MeshInstance3D in atleta.find_children("*", "MeshInstance3D"):
	if m.find_blend_shape_by_name("smile") >= 0:
		anim.mixer_applied.connect(func(): m.set("blend_shapes/smile", 0.8))
```

## Sprites

`sprites/personagens/<esporte>/<atleta>.json` descreve as imagens do atleta. Para cada vista e movimento ele diz o arquivo, o tamanho do quadro em pixels, colunas, linhas, número de quadros, quadros por segundo, se repete, e a `ancora`: o ponto do chão, de 0 a 1 dentro do quadro. `pixelsPorMetro` é a escala da vista.

| Esporte | Vistas |
|---|---|
| Futebol | `lado` e `8dir` (visto de cima, 8 direções, uma por linha). O goleiro também tem `frente` |
| Tênis | `costas` e `frente`, com raquete |
| Skate | `lado`, com skate |
| Snow | `costas` e `lado`, com prancha |

Alguns movimentos saem do lugar, como o carrinho. Neles, `desloca` traz para cada quadro quantos pixels somar à posição do sprite: x para a direita e y para baixo, contados desde o começo do movimento. `velocidade`, `contato`, `solta_bola`, `decolagem` e `pouso` são os mesmos dos modelos 3D.

`sprites/retratos/` tem o rosto de cada atleta para menus. `sprites/itens/` e `sprites/cenarios/` têm a foto de cada item e cenário em 768 px, com fundo transparente. As bolas também têm uma tira `_rolando` com 16 quadros de 192 px.

No Godot, este script monta todas as animações de uma vista:

```gdscript
extends AnimatedSprite2D

@export_file("*.json") var ficha := "res://feito_pelo_claude/sprites/personagens/futebol/fut_camisa10.json"
@export var vista := "lado"

func _ready() -> void:
	var dados: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(ficha))
	var clipes: Dictionary = dados.vistas[vista].clipes
	sprite_frames = SpriteFrames.new()
	centered = false
	for nome: String in clipes:
		var c: Dictionary = clipes[nome]
		var folha: Texture2D = load(ficha.get_base_dir().path_join(c.arquivo))
		var w := int(c.quadro[0])
		var h := int(c.quadro[1])
		sprite_frames.add_animation(nome)
		sprite_frames.set_animation_speed(nome, c.fps)
		sprite_frames.set_animation_loop(nome, c.loop)
		for i in int(c.quadros):
			var corte := AtlasTexture.new()
			corte.atlas = folha
			corte.region = Rect2(i % int(c.colunas) * w, i / int(c.colunas) * h, w, h)
			sprite_frames.add_frame(nome, corte)
	animation_changed.connect(func() -> void:
		var c: Dictionary = clipes[animation]
		offset = -Vector2(c.quadro[0] * c.ancora[0], c.quadro[1] * c.ancora[1]))
	play("jog")
```

---

© 2026 Rodrigo. Todos os direitos reservados. [Voltar](README.md)
