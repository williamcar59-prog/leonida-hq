# Leonida HQ · GTA 6 Companion

App companheiro (PWA) para **GTA 6**: roteiro completo do **Capítulo 1 ao 5**, **mapa interativo de Leonida** com os **carros do Randy**, missões com **dicas de como fazer** e perdíveis, **garagem com catálogo de veículos** e bolsas de saque, loot, dinheiro, preparação para o final e extras (cofres, senhas e regras). Tudo salvo **no navegador de cada pessoa** (sem login, sem servidor, sem banco).

> Guia de fã, não oficial; sem vínculo com a Rockstar Games ou a Take-Two Interactive.

## Link público

Publicado no GitHub Pages: **https://williamcar59-prog.github.io/leonida-hq/**

- Funciona no celular e no PC.
- Pode ser **instalado como app** (PWA) e funciona **offline**.
- **Cada pessoa começa zerada.** Nenhuma informação de outra pessoa aparece no app: na primeira visita, um assistente (**Configurar meu save**) pergunta se a pessoa quer começar um jogo novo do zero, configurar o save em que já está (capítulo/passo do roteiro, carros, dinheiro, relação e perfis) ou importar um backup `.json`.
- Depois dá para refazer essa configuração a qualquer momento em **Início → ⚙ Configurar meu save** ou **Backup**; e **Backup → Recomeçar do zero** apaga o save deste navegador e reabre o assistente.

## O que tem dentro (v0.5.0)

| Aba | O que faz |
|---|---|
| **Início** | Painel do **seu** save: progresso por capítulo, próximo passo do roteiro, aviso do ponto sem volta do capítulo atual, prazos do Cap. 4, bolsas/valor da garagem, corrida dos US$ 2 milhões, checklist do melhor final e botão **⚙ Configurar meu save** |
| **Roteiro** | **147 passos em 5 capítulos**: Cap. 1 *Just Like Paradise* (37), Cap. 2 *Paradise Lost* (18), Cap. 3 *T.A.D.M.* (33), Cap. 4 *Vice City, Baby* (43) e Cap. 5 *Top of the World, Ma* (16), com fases, prazos, códigos, saves e filtro “só pendentes” |
| **Missões** | Missões do **Capítulo 4** (26 principais + extras + opcionais/perdíveis + strands) com busca, filtro, status clicável e **“💡 Como fazer”**: uma mini-ordem recomendada por missão (dá para seguir só se quiser) |
| **Perdíveis** | Prazos do **Capítulo 4** com status clicável (pendente → feito → perdido) |
| **Randy** | **Carros do Randy**: os **22 veículos** da cadeia (Zorrusso, 18 da Wish List/board e as chamadas especiais Coquette D10, Mamba GT e Thrax), **todos com foto local**, além de **onde encontrar**, **pino no mapa** (22 pinos dourados), **pagamento**, **dicas de roubo** passo a passo e botão “Marcar como entregue” (progresso salvo, filtros Todos/Pendentes/Entregues). Inclui as regras da cadeia (Key Cloner, WAiNK, rastreador avançado, Leonida Auto World, áreas de caça, spawns) e as recompensas (Supply & Demand, Capital Offense, Domestic Timbers, Rastreador Avançado) |
| **Mapa** | **Mapa interativo de Leonida** sobre o **mapa limpo em alta resolução** (4000×5581: pôster “The Great State of Leonida” sem moldura, grade, legenda, selo, título e bússola) com os **981 lugares** (dados CC BY 4.0 do gtadb.org via gta6-game.org) e os **22 carros do Randy** como losangos dourados (tracejado = pino aproximado): arrastar, pinça/roda/botões de zoom, busca com sugestões, 11 categorias + chip “Carros do Randy”, atalhos do guia, detalhe do lugar/carro e links diretos (`#/mapa?pin=randy-thrax`, `#/mapa?randy=1`) |
| **Garagem** | Botão **＋ Adicionar carro** abre o catálogo com **132 veículos** (os 16 originais + 116 do catálogo extra) com foto local, ano, classe e **porta-malas já preenchido** (campo Storage do GTABase); cada carro vira o cartão completo com controle de bolsas (− / + e valor), remoção, totais, ordenação, busca e calculadora de transporte (maior porta-malas + 4 na mão). A garagem começa vazia: cada um adiciona os carros que tem |
| **Loot** | Onde estão as bolsas, para quem vender (Tyrone × Yasmani), dicas e avisos de bolsa mista |
| **Dinheiro** | Carteira, conta corrente e Family Savings com barra até US$ 2.000.000; taxas do Abe (75k do Cap. 4 e reserva de 150k do Cap. 5) |
| **Final** | Nível de relação (meta 4/4 Hot Together), Perfil Criminal de Jason e Lucia, checklist do melhor final |
| **Saves** | Os 5 saves manuais recomendados + diário dos seus saves |
| **Extras** | **Cofres, keypads e senhas** com botão copiar (0420, 7700, 6823, 6969, 0300, 1122, 8046, 1965, 9256, 4124, 4444, laptop da Vanessa, 92665, 3718), **perdíveis por capítulo** (1 a 5), **regras de ouro**, **desbloqueios que valem ouro** e fatos de 100%/pós-jogo |
| **Backup** | Baixar/copiar/importar JSON, configurar/recarregar o save, instruções de instalação do PWA e fontes |

### Como funciona o “Configurar meu save”
- **Novo jogo (começar do zero):** perfil limpo — roteiro no Capítulo 1, garagem vazia, dinheiro zero.
- **Já estou jogando:** escolhe o capítulo e o último passo concluído (os capítulos anteriores são marcados como concluídos, o resto fica pendente), seleciona os carros que já tem no catálogo (com foto e porta-malas) e, opcionalmente, informa dinheiro, relação e perfis. Tudo pode ser ajustado depois nas abas.
- **Importar backup (.json):** restaura um backup exportado no próprio app (para trocar de aparelho/navegador).
- O assistente também pode ser reaberto em modo edição: recria roteiro, garagem (mantendo bolsas dos carros mantidos), dinheiro e final, sem mexer em missões e perdíveis do Cap. 4, diário de saves nem marcações do mapa.

## Rodar localmente

```powershell
npm.cmd install
npm.cmd run dev        # http://localhost:5183
npm.cmd test           # 42 testes da lógica (vitest)
npm.cmd run build      # gera dist/
npm.cmd run preview    # http://localhost:4182
```

Portas reservadas: **dev 5183 · preview 4182** (registradas em `MANUAL_IA_UTEIS/01-inventario-de-projetos.md`).

No build do GitHub Pages o workflow define `BASE_PATH=/leonida-hq/` (o `vite.config.ts` lê a variável). Localmente fica `/`.

## Dados e privacidade

- Chave do `localStorage`: `leonida-hq:perfil:v1`.
- Nada é enviado para servidor; o app não tem backend.
- O perfil guarda: `setupDone` (se o assistente de configuração já foi concluído/pulado), `steps` (roteiro dos 5 capítulos; o Cap. 4 mantém as chaves antigas `"1".."43"`), `garage` (bolsas/valores por carro), `myCars` (carros da garagem, inclusive os do catálogo), `mapFound` (lugares marcados no mapa), `randyDone` (ids dos carros do Randy entregues), `missions`/`missed` (Cap. 4), `money`, `relationship` e `saves`.
- **Primeira visita:** nenhum dado de outra pessoa é exibido — o perfil nasce zerado (`setupDone: false`) e o assistente **Configurar meu save** abre por cima. “Começar do zero” mantém tudo limpo e marca `setupDone: true`; “Já estou jogando” marca capítulos/passos, carros, dinheiro, relação e perfis; “Importar backup” restaura um `.json` exportado pelo próprio app.
- **Reabrir o assistente:** em Início ou Backup (modo edição). Ele recria roteiro, garagem (mantendo bolsas dos carros mantidos), dinheiro e final; missões e perdíveis do Cap. 4, diário de saves e mapa ficam como estão.
- Compatibilidade: perfis antigos (sem `setupDone`/`myCars`) carregam direto, sem assistente, e continuam com os 16 carros originais; a importação é validada e saneada (`validateProfile` em `src/lib/logic.ts`).
- Trocar de navegador/aparelho ou limpar os dados do navegador **não** leva o progresso junto — use **Backup → Baixar backup (.json)** e depois **Importar backup** (ou importe direto na tela inicial).

## Estrutura

```
LEONIDA_HQ/
├─ .github/workflows/deploy.yml   # push em main → testes → build → GitHub Pages
├─ public/
│  ├─ carros/                     # 16 fotos dos veículos originais (© Rockstar Games)
│  ├─ carros-catalogo/            # 116 fotos do catálogo extra, 640×360 webp (~940 KB)
│  ├─ carros-randy/               # 13 fotos extras dos carros do Randy (640×360 webp, ~95 KB)
│  ├─ mapa/leonida-mapa.webp      # mapa limpo em alta resolução (4000×5581, ~1,6 MB)
│  └─ icons/                      # ícones do PWA (192, 512, maskable, apple-touch)
├─ src/
│  ├─ data/
│  │  ├─ cars.ts / catalog.ts / allCars.ts   # 16 originais + 116 do catálogo + resolução
│  │  ├─ steps.ts / roadmap.ts               # Cap. 4 (43 passos) + roteiro 1–5 (147)
│  │  ├─ missionTips.ts                      # dicas “Como fazer” de cada missão do Cap. 4
│  │  ├─ randy.ts                            # 22 carros do Randy: localização, pino, pagamento e dicas de roubo
│  │  ├─ places.ts / mapMeta.ts              # 981 lugares, coordenadas alinhadas ao pôster e categorias
│  │  ├─ extras.ts                           # cofres, perdíveis por capítulo, regras, unlocks
│  │  ├─ missions.ts / missables.ts / fences.ts / savePoints.ts
│  │  └─ seed.ts                             # perfil zerado (novo jogador) + perfil do autor (só testes/legado)
│  ├─ lib/logic.ts                # funções puras (testadas): totais, transporte, dinheiro, validação
│  ├─ lib/setup.ts                # regras do assistente: stepsUpTo, buildSetupProfile, initialSetupFromProfile
│  ├─ lib/storage.ts              # load/save do localStorage (sem dado salvo → perfil zerado)
│  ├─ state/ProfileContext.tsx    # estado único do perfil + ações
│  ├─ pages/                      # uma página por aba (inclui Randy.tsx, Map.tsx e Extras.tsx)
│  └─ components/                 # Rich, MoneyInput, CarPicker, SetupWizard
├─ tests/logic.test.ts            # 42 testes (vitest)
└─ scripts/gen-icons.ps1          # gera os ícones do PWA sem dependências
```

## Fontes e licenças

- **Roteiro e guias**: PowerPyx, GTABase, gta6-game.org (Capítulos 1, 2, 3, 4, 5), IGN, Dexerto, ClickBait GamePlay, entre outros guias de comunidade citados na aba Backup.
- **Catálogo de veículos**: GTABase (`https://www.gtabase.com/gta-6/vehicles/`, páginas de cada veículo, campo **Storage** para porta-malas) — 116 veículos terrestres com capacidade listada, incluindo edições especiais (“Standouts”). Fotos © Rockstar Games, redimensionadas para 640×360 webp e usadas para referência pessoal. Veículos sem o campo Storage no GTABase não entraram no catálogo extra.
- **Mapa**: a **imagem de base** é o pôster “The Great State of Leonida” em alta resolução (arquivo `Leonida_Map_Poster_Printable.jpg`, 5775×7900, fornecido pelo autor do projeto na pasta `GTA 6`). Ele foi **tratado** pelo script `GTA 6/ferramentas-mapa/preparar-master.mjs` (CMYK→sRGB por ICC, recorte da moldura, remoção das linhas de grade e clonagem de oceano sobre legenda, selo, título e bússola), gerando um master 5374×7498; o app usa esse master em `public/mapa/leonida-mapa.webp` (4000×5581, ~1,6 MB). Os **981 lugares e coordenadas** são do **GTA VI Landmarks Data (CC BY 4.0)** — https://map.gtadb.org, por gtadb.org e a GTA VI Mapping Community, via gta6-game.org; recorte, categorias em português e nomes de exibição foram modificados, e as coordenadas foram alinhadas ao pôster por registro de bordas (Sobel + escala/translação: `x = 0.926·u + 60,05`, `y = 0.93075·v + 94,66` no preview 1100×1506), depois convertidas para o recorte do master (subtraindo 200 px de left/top e normalizando por 5374×7498). A atribuição aparece no rodapé do mapa e na aba Backup.
- **Pasta `mapa_gta_render` (análise, não usada)**: a pasta contém uma página salva do **MapGenie** (`leonida.html` + `leonida.json`, 8,6 MB: 4.275 locais em 149 categorias) com tiles `day-v2`/`night-v3` hospedados no CDN do MapGenie em zoom 8–17 (só no z16 seriam ~65 mil tiles por estilo) e o runtime MapLibre (~800 KB). **Não foi incorporada** ao app: o conteúdo é proprietário (ToS/direitos autorais), dependeria de hotlink do CDN, não funcionaria offline e é pesada demais para um PWA. O que aproveitamos foi o **master limpo do pôster** gerado em `GTA 6/ferramentas-mapa/working/leonida-limpo.png` (feito com o script do próprio autor), que é a nova base do mapa. O MapGenie também bloqueia acesso automatizado (Client Challenge).
- **Carros do Randy**: localizações e dicas compiladas de gta.guide (“Randy’s wish list: all car locations”), Polygon, Guias GTA 6, Lootmapped, Complete GTA 6 (citando Push Square, VGC, PC Gamer e PowerPyx), GameRant e do checklist do Cap. 4 já usado no app. Coordenadas dos pinos: marcadores “Randy’s request” do maps.gta.guide (GTABase) para 16 carros; para Toros e Baller ST-D, coordenadas de lugares do gtadb; para Growler, Neon, Carbonizzare e Cypher, pontos aproximados sinalizados com “pino aproximado”. **Fotos dos 22 carros**: 7 do catálogo local/16 originais (Zorrusso, Toros, Jugular, Gauntlet Hellfire, Dubsta, Banshee, Coquette D10, Growler, Carbonizzare) e 13 novas em `public/carros-randy/` baixadas do GTABase (Infernus ’96, Windsor Drop, Tempesta, Paragon, Jubilee, Itali RSX, Furia, Baller ST-D, Neon, Cypher, Mamba GT, Thrax) e do gta.guide (Vitello), convertidas para 640×360 webp. O jogo tem várias versões de localização conforme o guia — por isso cada cartão lista pistas alternativas.
- **Cofres e senhas**: compilados dos guias do gta6-game.org para os Capítulos 1–3 e do checklist do Cap. 4 já usado no app.

Nomes de missões, capacidades e valores podem mudar com atualizações do jogo — em caso de divergência, vale o que aparece na tela (WAiNK, lista de História, mapas).
