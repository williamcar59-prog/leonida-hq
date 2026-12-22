# Leonida HQ · GTA 6 Companion

App companheiro (PWA) para **GTA 6 — Capítulo 4: “Vice City, Baby”**. Centraliza roteiro, missões, perdíveis, garagem com bolsas de saque, loot, dinheiro e preparação para o final — tudo salvo **no navegador de cada pessoa** (sem login, sem servidor, sem banco).

> Guia de fã, não oficial; sem vínculo com a Rockstar Games ou a Take-Two Interactive.

## Link público

Publicado no GitHub Pages: **https://williamcar59-prog.github.io/leonida-hq/**

- Funciona no celular e no PC.
- Pode ser **instalado como app** (PWA) e funciona **offline**.
- Cada pessoa tem o **próprio progresso** — quem abre pela primeira vez vê o *perfil de exemplo do autor* e pode usar **Backup → Recomeçar do zero** para começar o próprio save.

## O que tem dentro

| Aba | O que faz |
|---|---|
| **Início** | Painel: próximo passo do roteiro, prazos abertos, bolsas/valor na garagem, progresso dos US$ 2 milhões, missões feitas e checklist do melhor final |
| **Roteiro** | Os 43 passos do Cap. 4 em 6 fases, com prazos, saves obrigatórios e filtro “só pendentes” |
| **Missões** | 26 principais + extras + opcionais/perdíveis + outras strands. Busca, filtro por tipo e status clicável (bloqueada → disponível → feito) |
| **Perdíveis** | Tabela de prazos (Bad Driver!, Shayna, LMG-6, K17, KZ-59, Thrax, Sunet…) com status clicável (pendente → feito → perdido) |
| **Garagem** | 16 carros com foto, nome oficial, como identificar, capacidade de porta-malas, controle de bolsas (− / + e valor), totais, ordenação, busca e calculadora de transporte |
| **Loot** | Onde estão as bolsas, para quem vender (Tyrone × Yasmani), dicas e avisos de bolsa mista |
| **Dinheiro** | Carteira, conta corrente e Family Savings com barra até US$ 2.000.000; taxas do Abe (75k do Cap. 4 e reserva de 150k do Cap. 5) |
| **Final** | Nível de relação (meta 4/4 Hot Together), Perfil Criminal de Jason e Lucia, checklist do melhor final |
| **Saves** | Os 5 saves manuais recomendados + diário dos seus saves |
| **Backup** | Exportar/baixar JSON, copiar, importar, recomeçar do zero, restaurar exemplo e instruções de instalação do PWA |

## Rodar localmente

```powershell
npm.cmd install
npm.cmd run dev        # http://localhost:5183
npm.cmd test           # testes da lógica (vitest)
npm.cmd run build      # gera dist/
npm.cmd run preview    # http://localhost:4182
```

Portas reservadas: **dev 5183 · preview 4182** (registradas em `MANUAL_IA_UTEIS/01-inventario-de-projetos.md`).

No build do GitHub Pages o workflow define `BASE_PATH=/leonida-hq/` (o `vite.config.ts` lê a variável). Localmente fica `/`.

## Dados e privacidade

- Chave do `localStorage`: `leonida-hq:perfil:v1`.
- Nada é enviado para servidor; o app não tem backend.
- Trocar de navegador/aparelho ou limpar dados do navegador **não** leva o progresso junto — use **Backup → Baixar backup (.json)** e depois **Importar backup**.
- A importação é validada e saneada (`validateProfile` em `src/lib/logic.ts`).
- Quem abre pela primeira vez recebe o perfil de exemplo do autor (20 bolsas / US$ 3.793.200 em 4 carros + progresso do Cap. 4); **Backup → Recomeçar do zero** cria um perfil limpo.

## Estrutura

```
LEONIDA_HQ/
├─ .github/workflows/deploy.yml   # push em main → testes → build → GitHub Pages
├─ public/
│  ├─ carros/                     # 16 fotos dos veículos (© Rockstar Games)
│  └─ icons/                      # ícones do PWA (192, 512, maskable, apple-touch)
├─ src/
│  ├─ data/                       # carros, 43 passos, missões, perdíveis, receptadores, saves, seed
│  ├─ lib/logic.ts                # funções puras (testadas): totais, transporte, dinheiro, validação
│  ├─ lib/storage.ts              # load/save do localStorage
│  ├─ state/ProfileContext.tsx    # estado único do perfil + ações
│  ├─ pages/                      # uma página por aba
│  └─ components/                 # Rich (negrito), MoneyInput
├─ tests/logic.test.ts            # testes (vitest)
└─ scripts/gen-icons.ps1          # gera os ícones do PWA sem dependências
```

## Fontes do conteúdo

Guia do Capítulo 4 montado a partir de guias de comunidade (PowerPyx, GTABase, ScreenRant, GameRant, The Tab, gta6.house, gta6-game.org, GamePowerUps, ShowGamer, RareThief, GTABoom, games.gg, Eurogamer, VULKK) e dos capítulos do vídeo do canal ClickBait GamePlay, além dos dados de porta-malas de GTABase, GTABoss, tracker.gg, Game8 e leonidaracing. Fotos © Rockstar Games, obtidas em GTABase, GTA Wiki e gta6-life, usadas para referência pessoal.

Nomes de missões, capacidades e valores podem mudar com atualizações do jogo — em caso de divergência, vale o que aparece na tela (WAiNK, lista de História, mapas).
