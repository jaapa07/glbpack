# glbpack

Set 3D em estilo anime de batalha, com personagens e itens originais em GLB.

## Guerreiros

### Guerreiro solar

Luta com a força do sol: cabelo branco de pontas douradas, túnica branca e ouro. [`guerreiros/guerreiro_solar.glb`](guerreiros/guerreiro_solar.glb): 1,85 m de altura, 60 mil triângulos, 2,5 MB.

![Guerreiro solar](previas/guerreiro_solar.jpg)

## Como usar

- Cada arquivo tem uma malha, um material PBR e a textura embutida (2048 × 2048).
- Medidas em metros, eixo Y para cima, frente virada para +Z, origem no chão e no centro.
- Os personagens não têm esqueleto nem animação. Para animar, é preciso fazer o rig antes (Blender, por exemplo).

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const { scene: guerreiro } = await new GLTFLoader().loadAsync('guerreiros/guerreiro_solar.glb');
cena.add(guerreiro);
```

## Como foi feito

Arte gerada com FLUX.2 klein 4B (Apache 2.0), fundo removido com BiRefNet (MIT), forma 3D gerada com TripoSG (MIT) e textura projetada da arte na malha.
