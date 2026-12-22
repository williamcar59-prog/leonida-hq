# Leonida HQ · GTA 6 Companion

App companheiro (PWA) para **GTA 6**: roteiro completo do **Capítulo 1 ao 5**, **mapa interativo de Leonida**, missões e perdíveis, **garagem com catálogo de veículos** e bolsas de saque, loot, dinheiro, preparação para o final e extras (cofres, senhas e regras). Tudo salvo **no navegador de cada pessoa** (sem login, sem servidor, sem banco).

> Guia de fã, não oficial; sem vínculo com a Rockstar Games ou a Take-Two Interactive.

## Link público

Publicado no GitHub Pages: **https://williamcar59-prog.github.io/leonida-hq/**

- Funciona no celular e no PC.
- Pode ser **instalado como app** (PWA) e funciona **offline**.
- Cada pessoa tem o **próprio progresso** — quem abre pela primeira vez vê o *perfil de exemplo do autor* e pode usar **Backup → Recomeçar do zero** para começar o próprio save (roteiro no Capítulo 1, garagem vazia, mapa limpo).

## O que tem dentro (v0.2.0)

| Aba | O que faz |
|---|---|
| **Início** | Painel: progresso por capítulo, próximo passo do roteiro, aviso do ponto sem volta do capítulo atual, prazos do Cap. 4, bolsas/valor da garagem, corrida dos US$ 2 milhões e checklist do melhor final |
| **Roteiro** | **147 passos em 5 capítulos**: Cap. 1 *Just Like Paradise* (37), Cap. 2 *Paradise Lost* (18), Cap. 3 *T.A.D.M.* (33), Cap. 4 *Vice City, Baby* (43, os mesmos passos de antes) e Cap. 5 *Top of the World, Ma* (16), com fases, prazos, códigos, saves e filtro “só pendentes” |
| **Missões** | Missões do **Capítulo 4** (26 principais + extras + opcionais/perdíveis + strands) com busca, filtro e status clicável |
| **Perdíveis** | Prazos do **Capítulo 4** com status clicável (pendente → feito → perdido) |
| **Mapa** | **Mapa interativo de Leonida** com os **981 lugares** (base e dados CC BY 4.0 do gtadb.org / GTA VI Mapping Community via gta6-game.org): arrastar, pinça/roda/botões de zoom, busca com sugestões, 11 categorias com filtro, atalhos do guia (Y Hotel, BuckMe, Starlet Motel, VCIA, Megamundo, Leaf Links, Ammu-Nation), detalhes do lugar e marcação de “encontrado” |
| **Garagem** | Botão **＋ Adicionar carro** abre o catálogo com **132 veículos** (os 16 originais + 116 do catálogo extra) com foto local, ano, classe e **porta-malas já preenchido** (campo Storage do GTABase); cada carro vira o cartão completo com controle de bolsas (− / + e valor), remoção, totais, ordenação, busca e calculadora de transporte (maior porta-malas + 4 na mão) |
| **Loot** | Onde estão as bolsas, para quem vender (Tyrone × Yasmani), dicas e avisos de bolsa mista |
| **Dinheiro** | Carteira, conta corrente e Family Savings com barra até US$ 2.000.000; taxas do Abe (75k do Cap. 4 e reserva de 150k do Cap. 5) |
| **Final** | Nível de relação (meta 4/4 Hot Together), Perfil Criminal de Jason e Lucia, checklist do melhor final |
| **Saves** | Os 5 saves manuais recomendados + diário dos seus saves |
| **Extras** | **Cofres, keypads e senhas** com botão copiar (0420, 7700, 6823, 6969, 0300, 1122, 8046, 1965, 9256, 4124, 4444, laptop da Vanessa, 92665, 3718), **perdíveis por capítulo** (1 a 5), **regras de ouro**, **desbloqueios que valem ouro** e fatos de 100%/pós-jogo |
| **Backup** | Baixar/copiar/importar JSON, recomeçar do zero, restaurar exemplo do autor, instruções de instalação do PWA e fontes |

## Rodar localmente

```powershell
npm.cmd install
npm.cmd run dev        # http://localhost:5183
npm.cmd test           # 33 testes da lógica (vitest)
npm.cmd run build      # gera dist/
npm.cmd run preview    # http://localhost:4182
```

Portas reservadas: **dev 5183 · preview 4182** (registradas em `MANUAL_IA_UTEIS/01-inventario-de-projetos.md`).

No build do GitHub Pages o workflow define `BASE_PATH=/leonida-hq/` (o `vite.config.ts` lê a variável). Localmente fica `/`.

## Dados e privacidade

- Chave do `localStorage`: `leonida-hq:perfil:v1`.
- Nada é enviado para servidor; o app não tem backend.
- O perfil guarda: `steps` (roteiro dos 5 capítulos; o Cap. 4 mantém as chaves antigas `"1".."43"`), `garage` (bolsas/valores por carro), `myCars` (carros da garagem, inclusive os do catálogo), `mapFound` (lugares marcados no mapa), `missions`/`missed` (Cap. 4), `money`, `relationship` e `saves`.
- Compatibilidade: perfis antigos sem `myCars` continuam com os 16 carros originais; a importação é validada e saneada (`validateProfile` em `src/lib/logic.ts`).
- Trocar de navegador/aparelho ou limpar os dados do navegador **não** leva o progresso junto — use **Backup → Baixar backup (.json)** e depois **Importar backup**.
- O perfil de exemplo do autor tem o Cap. 1–3 concluído (88/147 passos), Cap. 4 em andamento, 16 carros e 20 bolsas / US$ 3.793.200 em 4 carros.

## Estrutura

```
LEONIDA_HQ/
├─ .github/workflows/deploy.yml   # push em main → testes → build → GitHub Pages
├─ public/
│  ├─ carros/                     # 16 fotos dos veículos originais (© Rockstar Games)
│  ├─ carros-catalogo/            # 116 fotos do catálogo extra, 640×360 webp (~940 KB)
│  ├─ mapa/leonida-atlas.webp     # atlas estático de Leonida (1100×1430, ~150 KB)
│  └─ icons/                      # ícones do PWA (192, 512, maskable, apple-touch)
├─ src/
│  ├─ data/
│  │  ├─ cars.ts / catalog.ts / allCars.ts   # 16 originais + 116 do catálogo + resolução
│  │  ├─ steps.ts / roadmap.ts               # Cap. 4 (43 passos) + roteiro 1–5 (147)
│  │  ├─ places.ts / mapMeta.ts              # 981 lugares do mapa, coordenadas e categorias
│  │  ├─ extras.ts                           # cofres, perdíveis por capítulo, regras, unlocks
│  │  ├─ missions.ts / missables.ts / fences.ts / savePoints.ts
│  │  └─ seed.ts                             # perfis autor e limpo
│  ├─ lib/logic.ts                # funções puras (testadas): totais, transporte, dinheiro, validação
│  ├─ lib/storage.ts              # load/save do localStorage
│  ├─ state/ProfileContext.tsx    # estado único do perfil + ações
│  ├─ pages/                      # uma página por aba (inclui Map.tsx e Extras.tsx)
│  └─ components/                 # Rich, MoneyInput, CarPicker
├─ tests/logic.test.ts            # 33 testes (vitest)
└─ scripts/gen-icons.ps1          # gera os ícones do PWA sem dependências
```

## Fontes e licenças

- **Roteiro e guias**: PowerPyx, GTABase, gta6-game.org (Capítulos 1, 2, 3, 4, 5), IGN, Dexerto, ClickBait GamePlay, entre outros guias de comunidade citados na aba Backup.
- **Catálogo de veículos**: GTABase (`https://www.gtabase.com/gta-6/vehicles/`, páginas de cada veículo, campo **Storage** para porta-malas) — 116 veículos terrestres com capacidade listada, incluindo edições especiais (“Standouts”). Fotos © Rockstar Games, redimensionadas para 640×360 webp e usadas para referência pessoal. Veículos sem o campo Storage no GTABase não entraram no catálogo extra.
- **Mapa**: **GTA VI Landmarks Data (CC BY 4.0)** — https://map.gtadb.org, por gtadb.org e a GTA VI Mapping Community; recorte, categorias em português e nomes de exibição modificados. Imagem de base: atlas estático do mapa de gta6-game.org (mesma licença CC BY 4.0). A atribuição aparece no rodapé do mapa e na aba Backup.
- **Cofres e senhas**: compilados dos guias do gta6-game.org para os Capítulos 1–3 e do checklist do Cap. 4 já usado no app.

Nomes de missões, capacidades e valores podem mudar com atualizações do jogo — em caso de divergência, vale o que aparece na tela (WAiNK, lista de História, mapas).
