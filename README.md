# glbpack

Set 3D em GLB, separado por tipo. Abra a pasta para ver cada peça com imagem, nome e medida.

| Pasta | O que tem | Prontas |
| --- | --- | --- |
| [`personagens_anime`](personagens_anime) | Lutadores adultos em estilo anime de batalha | 1 de 8 |
| [`personagens_chibi`](personagens_chibi) | Versões em miniatura, de cabeça grande | 0 de 11 |
| [`personagens_reais`](personagens_reais) | Pessoas em estilo realista | 0 de 2 |
| [`personagens_explorer`](personagens_explorer) | Os cinco heróis do jogo Explorer | 5 de 5 |
| [`cenario`](cenario) | Peças realistas para montar o ambiente: banco, cone, lata de lixo, luminária e caixas | 1 de 6 |
| [`armas`](armas) | Armas, amuletos e braçais dos personagens de anime | 0 de 21 |
| [`objetos`](objetos) | Roupas e objetos realistas do dia a dia | 0 de 19 |

## [Personagens anime](personagens_anime)

<a href="personagens_anime"><img src="previas/mini/guerreiro_solar.jpg" width="130" alt="Guerreiro solar" title="Guerreiro solar"></a>

## [Personagens do Explorer](personagens_explorer)

<a href="personagens_explorer"><img src="previas/mini/teo_cavaleiro.jpg" width="130" alt="Téo, cavaleiro" title="Téo, cavaleiro"></a>
<a href="personagens_explorer"><img src="previas/mini/aurora_lanceira.jpg" width="130" alt="Aurora, lanceira" title="Aurora, lanceira"></a>
<a href="personagens_explorer"><img src="previas/mini/lis_arqueira.jpg" width="130" alt="Lis, arqueira" title="Lis, arqueira"></a>
<a href="personagens_explorer"><img src="previas/mini/celeste_maga.jpg" width="130" alt="Celeste, maga" title="Celeste, maga"></a>
<a href="personagens_explorer"><img src="previas/mini/caio_espadachim.jpg" width="130" alt="Caio, espadachim" title="Caio, espadachim"></a>

## [Cenário](cenario)

<a href="cenario"><img src="previas/mini/caixa_de_madeira.jpg" width="130" alt="Caixa de madeira" title="Caixa de madeira"></a>

## Direitos

**© 2026 Rodrigo. Todos os direitos reservados.** Vale para todas as peças, inclusive as que forem adicionadas depois. Para usar, copiar, modificar ou vender qualquer uma, é preciso ter autorização do autor. Veja o arquivo [LICENSE](LICENSE).

## Como usar

- Cada arquivo tem material PBR e textura embutida (2048 × 2048).
- Medidas em metros, eixo Y para cima, frente virada para +Z, origem no chão e no centro.
- Os personagens não têm esqueleto nem animação. Para animar, é preciso fazer o rig antes (Blender, por exemplo).

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const { scene: guerreiro } = await new GLTFLoader().loadAsync('personagens_anime/guerreiro_solar.glb');
cena.add(guerreiro);
```

## Como foi feito

Arte gerada com FLUX.2 klein 4B (Apache 2.0), fundo removido com BiRefNet (MIT), forma 3D gerada com TripoSG (MIT) e textura projetada da arte na malha.

Os personagens do Explorer são exceção: vieram prontos do Tripo, com malha e texturas próprias.
