# survival-pack

O resource pack do servidor. O AgroBase manda cada jogador baixar o zip publicado aqui, direto do GitHub.

## Onde fica cada coisa

| Pasta | O que tem |
| --- | --- |
| `assets/survival/items/` | O item na mão: liga o id ao modelo. Um arquivo por item (`queijo_minas.json`) |
| `assets/survival/items/movel/` | O móvel no chão, um arquivo por estágio (`moinho.json`, `moinho_girando.json`) |
| `assets/survival/models/item/` e `models/movel/` | Modelos exportados do Blockbench |
| `assets/survival/textures/item/` e `textures/movel/` | Texturas PNG |
| `assets/minecraft/atlases/` | Diz ao jogo para carregar também as texturas de `textures/movel/` |
| `cosmeticos/pack/assets/submundo/` | As skins e as caixas do Cosméticos. Gerado: não edite à mão |
| `fauna/pack/assets/bettermodel/` | Os 49 animais. Gerado pelo BetterModel: não edite à mão |
| `bestiario/pack/assets/submundo/` | O Atlas da Fauna: o livro, os retratos e os botões. Gerado: não edite à mão |
| `boss/pack/assets/` | O modelo dos bosses, o cristal e o estilhaço de cada um. Gerado pelo projeto `submundoboss`: não edite à mão |
| `noites/pack/assets/` | As criaturas das noites, os arautos, o Aprendiz do Coveiro e Lilith, a Guia. Gerado pelo `arte/pacote.py` do projeto `submundonoites`: não edite à mão |
| `blockbench/` | Os projetos `.bbmodel`. Não vão no zip |

O zip junta `assets/`, `cosmeticos/pack/assets/`, `fauna/pack/assets/`, `bestiario/pack/assets/`, `boss/pack/assets/` e `noites/pack/assets/`. O `montar.py` recusa
arquivo repetido entre elas, pasta de outro dono, referência que não existe e textura que o jogo não carregaria. O
Cosméticos e o Atlas dividem o namespace `submundo`: tudo do Atlas fica em pastas e arquivos com `bestiario` no nome.

O jogo só carrega sozinho as texturas de `textures/item/` e `textures/block/`. Numa pasta nova, acrescente a fonte dela
em `assets/minecraft/atlases/items.json`, ou o modelo aparece roxo e preto.

As skins e caixas vêm da arte do Codex e são geradas pelo repositório `cosmeticos`, com `python arte/exportar.py`. Para
ler o zip com o código do próprio jogo, rode lá `bash robo/conferir-pacote.sh`.

Os animais vêm da pasta `fauna` do projeto. Mudou um modelo? No servidor, `/bettermodel reload`, e copie
`plugins/BetterModel/build/assets/bettermodel` por cima de `fauna/pack/assets/bettermodel` (apague a pasta antiga antes: um
modelo menor deixa arquivos sobrando). O `config.yml` do BetterModel tem de estar com `use-obfuscation: false`, ou os nomes
mudam a cada vez.

O Atlas vem do projeto `bestiario`: a arte sai em `pack/assets`, e é essa pasta que se copia para `bestiario/pack/assets`.

## Versões do jogo

O `pack.mcmeta` aceita os formatos de 97.1 (Minecraft 26.3, a versão do servidor) a 104.0 (26.4.1). Em 23/12/2026, o zip foi lido com o código dos dois clientes: itens, modelos, texturas, skins e caixas valem nos dois. Quem joga numa versão mais nova que a do servidor entra pelo ViaVersion e recebe este mesmo pacote; sem a faixa, o jogo dele o recusaria por velho.

Saiu versão nova do Minecraft? Confira com `robo/conferir-pacote.sh` do repositório `cosmeticos`, com o jar do cliente novo em `CLIENTE`, e só então aumente o `max_format`.

## Acrescentar um item

1. No Blockbench, abra o projeto (Java Block/Item). Na textura, use o namespace `survival` e a pasta `item` (ou `movel`), e marque-a para as partículas (clique direito nela). Sem isso, as migalhas de quem come saem roxas e pretas.
2. File > Export > Export Block/Item Model, em `models/item/<id>.json`. Salve a textura em `textures/item/<id>.png`.
3. Crie `items/<id>.json`:
   ```json
   { "model": { "type": "minecraft:model", "model": "survival:item/<id>" } }
   ```
4. Rode `python montar.py`. Ele confere tudo e diz o que falta.

Móvel: desenhe do chão para cima, com a **frente no norte**, e ponha o modelo em `models/movel/`. Crie
`items/<id>.json` (na mão) e `items/movel/<id>.json` (no chão), os dois apontando para ele.

## Publicar

1. Commit e push na `main`. A Action confere, monta o zip e cria uma Release.
2. No survival, `/agrobase pacote recarregar`; no lobby, `/limiar recarregar`. Sem o segundo, o lobby manda o pacote velho e cada pessoa carrega dois.

Até o passo 2, o servidor continua mandando a versão anterior, e ninguém é desconectado.

O repositório precisa ser **público**: o jogo dos jogadores baixa o zip sem login.

## Modelos

Todos têm o projeto em `blockbench/`. Ainda não foram vistos num cliente de verdade.

- `moinho_girando` é o `moinho` com as velas giradas 45° (grupo `velas`, eixo z, origem no cubo). Mexeu num, refaça o outro.
- No `suco_laranja`, o vidro é semitransparente e fica por último na lista de elementos: o jogo desenha primeiro o suco e depois o vidro por cima. Ao acrescentar peças, mantenha o grupo `copo` no fim.
- Árvores do Pomar e Apiário (`<arvore>_muda`, `_jovem`, `_florida`, `_frutos`): jovem, florida e com frutos são desenhadas em escala 1:2 (8 unidades = 1 bloco) e usam `scale 2` e `translation [0, 8, 0]` na visão fixed, para passar dos 2 blocos do limite. A muda é em escala cheia, sem fixed, e é também o modelo do item da muda. As quatro de cada espécie dividem a mesma textura (`textures/movel/<arvore>.png`, 32 × 32), e a florida e a com frutos têm as mesmas posições de flor e fruto, para a troca de modelo ficar suave.
  - A copa é feita de lobos em fatias (cruz mais uma fatia girada 45°) com tufos recortados em cruz na superfície; flores, folhas das mudas e tufos usam pixels transparentes da textura.
  - Itens do pomar (`laranja`, `limao`, `manga`, `jabuticaba`, `uva`, `mel_*`): 3D, textura própria 32 × 32 em `textures/item/`, 1 pixel por unidade (o rótulo do mel tem 2). No mel, o vidro é semitransparente e fica por último na lista de elementos, como no `suco_laranja`.
  - Tudo gerado por código, com os scripts em `blockbench/codigo/pomar_*.js`. No console do Blockbench, carregue `pomar_base.js`, depois `pomar_arvores.js` e `pomar_itens.js`; `PA2.make('laranjeira', 'frutos')` ou `PA2.item('manga')` monta, e `PA2.save('laranjeira_frutos', 'movel', ['movel/laranjeira_frutos'])` grava (a muda grava também `['laranjeira_muda']`; os itens, `PA2.save('manga', 'item', ['manga'])`). O caminho do pacote está fixo no topo de `pomar_base.js`.
- Produtos e estações da Agroindústria: gerados por código no Blockbench, com os scripts em `blockbench/codigo/`.
  - Os scripts: `ag.js` monta, pinta e salva; `itens1.js`, `itens2.js` e `estacoes.js` descrevem cada modelo; `recolor.js` faz a `limonada` e o `suco_manga` a partir do `suco_laranja`, mudando só a cor.
  - Para refazer um modelo, rode no console do Blockbench, com `window.require = require` antes: carregue `ag.js` e o arquivo do modelo, depois chame `AG.build(ESTACOES.prensa)` e `AG.save('prensa', 'movel', 'prensa')`.
  - Produtos: textura 32 × 32, 1 pixel por unidade, apoiados no chão do bloco.
  - Estações: textura 32 × 32 e 1 pixel a cada 2 unidades, como o `moinho`. Os detalhes (boca do forno, porta, fornalha, tampo do barril) ficam a 1 pixel por unidade.
  - `forno_lenha_aceso` e `defumadouro_aceso` usam a mesma textura do modelo apagado e só acrescentam as peças de brasa, que brilham (`light_emission`).
  - Frente no norte: a boca do forno, a porta e a fornalha do defumadouro, a bica da prensa e a torneira do barril.
- Máquinas Agrícolas (`aspersor`, `plantadeira`, `colheitadeira`): textura 32 × 32, 1 pixel por unidade, frente no norte. A ligada (`aspersor_ligado`, `plantadeira_ligada`, `colheitadeira_ligada`) usa a textura da parada.
  - `aspersor_ligado` acrescenta quatro jatos translúcidos (grupo `jatos`), que passam até um bloco para fora da base. `plantadeira_ligada` e `colheitadeira_ligada` são a parada com as luzes acesas (`light_emission`).
  - A água do aspersor e o vidro da cabine são semitransparentes e ficam por último na lista de elementos, como no `suco_laranja`.
  - Gerados por `blockbench/codigo/maquinas.js` com o `ag.js`: `window.salvarMaquinas()` monta e grava os seis, com os itens.
- `marco_terreno` (Submundo): o Marco do SubMundo, que marca terrenos. Passa do bloco para cima e para baixo (de -15 a 32 unidades), e o que o encolhe na mão é o `display`. Gerado por `blockbench/codigo/marco_terreno.py`, sem o Blockbench: `python marco_terreno.py foto.png` grava modelo, textura, item e projeto, e tira a foto.
- `placa_fazenda` (Fazenda Registrada): tábua larga sobre dois mourões, 2 blocos de altura, frente no norte, com um feixe de trigo pintado na frente. O topo fica a 30 unidades, abaixo do texto que o AgroBase põe a 2,25 blocos. Textura 32 × 32, 1 pixel a cada 2 unidades; a frente da tábua tem 1 pixel por unidade. Gerado por `blockbench/codigo/placa.js` com o `ag.js`: `AG.build(PLACA)` e `AG.save('placa_fazenda', 'movel', 'placa_fazenda')`.
