# Movimentos

187 movimentos sem personagem, só com o esqueleto. Servem para pôr em outro personagem ou para carregar os movimentos uma vez só. O passo a passo está em [Pôr os movimentos em outro personagem](../COMO_USAR.md#pôr-os-movimentos-em-outro-personagem).

## [Luta](luta.glb)

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Parado em guarda | `idle` | 3,2 s | sim |
| Ataque: jab, direto e chute | `attack` | 2,0 s | não |
| Defesa | `defend` | 2,5 s | não |
| Soltar poder | `power` | 4,3 s | não |

Para personagem de cabeça grande e braço curto, use [`luta_chibi.glb`](luta_chibi.glb): são os mesmos quatro movimentos, ajustados para esse corpo.

## [Luta: Guerreiro sombrio](luta_sombrio.glb)

![Dez dos movimentos do Guerreiro sombrio](../../previas/luta_sombrio.webp)

61 movimentos: os quatro de `luta.glb`, no corpo dele, e mais 57. Como usar o avanço e a altura dos pulos está em [Os 61 movimentos do Guerreiro sombrio](../COMO_USAR.md#os-61-movimentos-do-guerreiro-sombrio).

### Os quatro básicos

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Parado em guarda | `idle` | 3,2 s | sim |
| Ataque: jab, direto e chute | `attack` | 2,0 s | não |
| Defesa | `defend` | 2,5 s | não |
| Soltar poder | `power` | 4,3 s | não |

### Socos e golpes de mão

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Jab | `jab` | 0,4 s | não |
| Direto | `direto` | 0,5 s | não |
| Jab e direto | `umdois` | 0,6 s | não |
| Cruzado | `cruzado` | 0,5 s | não |
| Gancho | `gancho` | 0,6 s | não |
| Gancho forte | `ganchao` | 0,7 s | não |
| Soco longo | `estocada` | 0,7 s | não |
| Golpe de mão | `faca` | 0,7 s | não |
| Martelo com a mão | `martelo` | 0,9 s | não |
| Martelo com as duas mãos | `martelao` | 1,0 s | não |

### Chutes e joelhada

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Chute baixo | `baixo` | 0,4 s | não |
| Chute médio | `medio` | 0,6 s | não |
| Chute frontal | `frontal` | 0,6 s | não |
| Chute lateral | `lateral` | 0,7 s | não |
| Chute circular alto | `circular` | 0,7 s | não |
| Joelhada | `joelhada` | 0,5 s | não |
| Chute giratório no ar | `giratorio` | 0,8 s | não |
| Voadora | `voadora` | 0,6 s | não |
| Chute borboleta | `borboleta` | 0,8 s | não |

### Parado

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Parado, guarda baixa | `parado` | 2,2 s | sim |
| Guarda, em movimento | `guarda2` | 2,0 s | sim |
| Gingar | `ginga` | 1,9 s | sim |
| Parado, relaxado | `relaxado` | 3,5 s | sim |
| Recuperar forças | `cura` | 2,4 s | sim |
| Bater no peito | `gorila` | 1,9 s | não |

### Andar e correr

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Andar em guarda | `walk` | 0,6 s | sim |
| Passo para a frente | `passo` | 1,1 s | sim |
| Passo para trás | `passo_tras` | 1,1 s | sim |
| Passo de lado | `passo_lado` | 0,6 s | sim |
| Trote | `trote` | 0,7 s | sim |
| Correr em guarda | `run` | 0,5 s | sim |
| Correr | `corre` | 0,5 s | sim |
| Arrancada | `arranca` | 0,4 s | não |
| Frear | `freia` | 0,7 s | não |
| Investida | `dash` | 0,5 s | não |

### Pulos e esquivas

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Pulo | `pulo` | 0,8 s | não |
| Pulo para a frente | `salto` | 0,8 s | não |
| Pulo para trás | `recuo` | 0,3 s | não |
| Mortal | `mortal` | 0,6 s | não |
| Estrela | `estrela` | 0,7 s | não |
| Rolamento | `rola` | 0,7 s | não |
| Abaixar e desviar | `abaixa` | 0,7 s | não |

### Levar golpe, cair e levantar

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Levar golpe | `hit` | 0,6 s | não |
| Levar golpe forte | `hit2` | 0,6 s | não |
| Tonto | `stun` | 1,6 s | sim |
| Tonto, cambaleando | `tonto` | 2,1 s | sim |
| Tropeçar | `tropeco` | 1,0 s | não |
| Escorregar | `escorrega` | 1,0 s | não |
| Cair | `fall` | 1,3 s | não |
| Cair de costas | `cai_costas` | 0,8 s | não |
| Cair girando | `cai_torce` | 1,0 s | não |
| Cair de frente | `cai_frente` | 0,9 s | não |
| Levantar | `rise` | 1,1 s | não |
| Levantar, estando de costas | `levanta_costas` | 1,2 s | não |
| Levantar, estando de bruços | `levanta_bruco` | 1,0 s | não |

### Vitória

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Comemorar | `win` | 3,2 s | não |
| Comemorar com calma | `vence` | 4,5 s | não |

## [Futebol](futebol.glb)

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Parado | `idle` | 2,7 s | sim |
| Parado, olhando em volta | `idle_olhar` | 4,6 s | sim |
| Andar | `walk` | 1,1 s | sim |
| Trote | `jog` | 0,8 s | sim |
| Correr | `run` | 0,8 s | sim |
| Correr no máximo | `sprint` | 0,6 s | sim |
| Passo lateral à esquerda | `strafe_left` | 0,4 s | sim |
| Passo lateral à direita | `strafe_right` | 0,4 s | sim |
| Correr de costas | `run_back` | 0,5 s | sim |
| Chute | `shot` | 2,4 s | não |
| Chute de esquerda | `shot_left` | 2,4 s | não |
| Cobrança de pênalti | `penalty_kick` | 2,8 s | não |
| Passe curto | `pass_short` | 1,7 s | não |
| Lançamento | `pass_lob` | 2,0 s | não |
| Voleio | `volley` | 2,0 s | não |
| Bicicleta | `bicycle_kick` | 2,0 s | não |
| Cabeceio | `header` | 1,4 s | não |
| Domínio no peito | `chest_control` | 1,8 s | não |
| Embaixadinha | `juggle` | 2,9 s | sim |
| Embaixadinha com a coxa | `knee_juggle` | 2,9 s | sim |
| Carrinho | `slide_tackle` | 2,2 s | não |
| Lateral com as mãos | `throw_in` | 1,6 s | não |
| Queda na falta | `fall_hit` | 1,1 s | não |
| Levantar | `get_up` | 2,0 s | não |
| Mãos na cintura | `hands_on_hips` | 6,0 s | sim |
| Reclamar com o juiz | `protest` | 4,3 s | não |
| Mãos na cabeça | `hands_on_head` | 3,0 s | não |
| Triste | `sad` | 3,3 s | sim |
| Aplauso | `clap` | 7,0 s | não |
| Aceno | `wave` | 2,8 s | não |
| Comemorar | `celebrate` | 3,3 s | não |
| Comemorar com o punho | `celebrate_fist` | 3,2 s | não |
| Apontar para o céu | `celebrate_point_sky` | 2,6 s | não |
| Escorregar de joelhos | `celebrate_knee_slide` | 2,8 s | não |
| Mortal | `celebrate_flip` | 1,5 s | não |
| Estrela | `celebrate_cartwheel` | 1,9 s | não |
| Dancinha | `celebrate_dance` | 6,0 s | sim |
| Levantar a taça | `celebrate_trophy` | 3,0 s | sim |
| Goleiro pronto | `gk_idle` | 2,4 s | sim |
| Goleiro para a esquerda | `gk_side_left` | 0,4 s | sim |
| Goleiro para a direita | `gk_side_right` | 0,4 s | sim |
| Ponte à esquerda | `gk_dive_left` | 1,7 s | não |
| Ponte à direita | `gk_dive_right` | 1,7 s | não |
| Defesa no alto | `gk_catch` | 1,6 s | não |
| Segurar a bola | `gk_hold` | 2,7 s | sim |
| Reposição com a mão | `gk_throw` | 2,0 s | não |
| Tiro de meta voador | `gk_drop_kick` | 2,4 s | não |

## [Tênis](tenis.glb)

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Parado | `idle` | 2,7 s | sim |
| Posição de espera | `ready` | 2,0 s | sim |
| Saltinho de preparação | `split_step` | 0,6 s | não |
| Andar | `walk` | 1,1 s | sim |
| Trote | `jog` | 0,8 s | sim |
| Correr | `run` | 0,8 s | sim |
| Correr no máximo | `sprint` | 0,6 s | sim |
| Passo lateral à esquerda | `strafe_left` | 0,4 s | sim |
| Passo lateral à direita | `strafe_right` | 0,4 s | sim |
| Correr de costas | `run_back` | 0,5 s | sim |
| Direita (forehand) | `forehand` | 1,3 s | não |
| Esquerda (backhand) | `backhand` | 1,3 s | não |
| Slice | `slice` | 1,2 s | não |
| Voleio de direita | `volley_fh` | 1,0 s | não |
| Voleio de esquerda | `volley_bh` | 1,0 s | não |
| Alcance de direita | `lunge_fh` | 1,3 s | não |
| Alcance de esquerda | `lunge_bh` | 1,3 s | não |
| Quicar a bola | `bounce_ball` | 0,9 s | sim |
| Saque | `serve` | 2,6 s | não |
| Smash | `smash` | 1,5 s | não |
| Punho cerrado | `fist_pump` | 3,2 s | não |
| Vibrar | `cheer` | 3,3 s | não |
| Frustração | `frustrated` | 4,3 s | não |
| Triste | `sad` | 3,3 s | sim |
| Aceno | `wave` | 2,8 s | não |
| Aplauso | `clap` | 2,0 s | sim |
| Levantar o troféu | `trophy` | 3,0 s | sim |

## [Skate](skate.glb)

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Parado | `idle` | 2,7 s | sim |
| Andar | `walk` | 1,3 s | sim |
| Correr | `run` | 0,8 s | sim |
| Remada | `push` | 1,6 s | sim |
| Andar no skate | `ride` | 3,0 s | sim |
| Agachado | `crouch` | 2,0 s | sim |
| Ollie | `ollie` | 1,6 s | não |
| Kickflip | `kickflip` | 1,7 s | não |
| Shove-it | `shove_it` | 1,7 s | não |
| Grind 50-50 | `grind_5050` | 2,0 s | sim |
| Manual | `manual` | 2,0 s | sim |
| Curva à esquerda | `turn_left` | 2,0 s | sim |
| Curva à direita | `turn_right` | 2,0 s | sim |
| Grab | `grab` | 2,0 s | não |
| No ar | `air` | 1,3 s | sim |
| Frear | `brake` | 2,0 s | não |
| Queda | `fall` | 1,9 s | não |
| Levantar | `get_up` | 3,2 s | não |
| Vitória | `victory` | 2,1 s | sim |

## [Snow](snow.glb)

| Movimento | Nome no arquivo | Duração | Em ciclo |
| --- | --- | --- | --- |
| Andar | `walk` | 1,1 s | sim |
| Correr | `run` | 0,8 s | sim |
| Parado | `idle` | 4,0 s | sim |
| Deslizar | `glide` | 3,0 s | sim |
| Curva à esquerda | `carveLeft` | 2,0 s | sim |
| Curva à direita | `carveRight` | 2,0 s | sim |
| Frear | `brake` | 2,2 s | não |
| Agachado para velocidade | `tuck` | 1,3 s | sim |
| Carregar o salto | `jumpCharge` | 1,3 s | sim |
| Decolagem | `takeoff` | 0,8 s | não |
| No ar | `airIdle` | 1,6 s | sim |
| Grab | `grab` | 1,4 s | não |
| Giro | `spin` | 1,2 s | não |
| Mortal | `flip` | 1,4 s | não |
| Aterrissagem leve | `landSoft` | 1,4 s | não |
| Aterrissagem pesada | `landHard` | 2,2 s | não |
| Corrimão | `grind` | 2,0 s | sim |
| Remada | `push` | 1,5 s | sim |
| Trombada | `hit` | 1,4 s | não |
| Queda | `fall` | 1,6 s | não |
| Recuperar o equilíbrio | `recover` | 3,0 s | não |
| Vitória | `victory` | 2,0 s | sim |
| Derrota | `defeat` | 4,0 s | sim |
| No teleférico | `liftIdle` | 4,0 s | sim |
| Sentar no teleférico | `liftEnter` | 2,9 s | não |
| Sair do teleférico | `liftExit` | 2,4 s | não |
| Salto completo 360 | `jump360` | 3,3 s | não |
| Salto completo com mortal | `jumpFlip` | 3,3 s | não |
| Salto completo com grab | `jumpGrab` | 3,4 s | não |

---

© 2026 Rodrigo. Todos os direitos reservados. [Voltar](../README.md)
