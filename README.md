# Leonida HQ · GTA 6 Companion

App companheiro (PWA) para **GTA 6**: roteiro completo do **Capítulo 1 ao 5**, **mapa interativo de Leonida** com os **carros do Randy**, **filtros de serviço e links diretos** para lugares, **missões e perdíveis de todos os capítulos** com **dicas de como fazer**, **checklist de 100% interativo**, **garagem com catálogo de veículos** e bolsas de saque, loot, dinheiro, preparação para o final, extras (cofres, senhas e regras), **busca global (Ctrl+K / “/”)**, **transferência do save por link**, **até 8 perfis no mesmo navegador**, **verificador de escolhas e finais** e **novidades da versão** no Início. Tudo salvo **no navegador de cada pessoa** (sem login, sem servidor, sem banco).

> Guia de fã, não oficial; sem vínculo com a Rockstar Games ou a Take-Two Interactive.

## Link público

Publicado no GitHub Pages: **https://williamcar59-prog.github.io/leonida-hq/**

- Funciona no celular e no PC.
- Pode ser **instalado como app** (PWA) e funciona **offline**.
- **Cada pessoa começa zerada.** Nenhuma informação de outra pessoa aparece no app: na primeira visita, um assistente (**Configurar meu save**) pergunta se a pessoa quer começar um jogo novo do zero, configurar o save em que já está (capítulo/passo do roteiro, carros, dinheiro, relação e perfis) ou importar um backup `.json`.
- Depois dá para refazer essa configuração a qualquer momento em **Início → ⚙ Configurar meu save** ou **Configurações**; **Configurações → Recomeçar do zero** apaga o save do perfil ativo e reabre o assistente; e **Configurações → Conta e perfis (Perfis neste navegador)** guarda até 8 perfis independentes para trocar entre eles.

## O que tem dentro (v0.15.0)

| Aba | O que faz |
|---|---|
| **Início** | Painel do **seu** save: banner de **instalação do app** (quando disponível), cartão **Novidades desta versão** (com histórico de versões, dispensável), progresso por capítulo, próximo passo do roteiro (com atalhos para missões e perdíveis do capítulo), aviso do ponto sem volta do capítulo atual, perdíveis pendentes do capítulo atual, bolsas/valor da garagem, corrida dos US$ 2 milhões, checklist do melhor final e botões **⚙ Configurar meu save** e **🔎 Buscar no guia** |
| **Roteiro** | **147 passos em 5 capítulos**: Cap. 1 *Just Like Paradise* (37), Cap. 2 *Paradise Lost* (18), Cap. 3 *T.A.D.M.* (33), Cap. 4 *Vice City, Baby* (43) e Cap. 5 *Top of the World, Ma* (16), com fases, prazos, códigos, saves, filtro “só pendentes”, **Ir para o próximo pendente** (destaca e rola até o passo), links para **Missões** e **Perdíveis do Cap. N** e link direto com destaque (`#/roteiro?cap=1&passo=c1-35`) |
| **Missões** | **162 missões dos Capítulos 1 a 5** (104 principais + extras + opcionais + strands): filtro por **capítulo**, por tipo e busca (inclui dicas), status clicável, **“💡 Como fazer”** (ordem recomendada/dicas nas missões-chave de todos os capítulos; no Cap. 4, todas as 51 entradas), atalho **Ir para a próxima pendente** (na ordem do jogo, pulando feitas/perdidas), **nomes em PT-BR entre parênteses** (ex.: “Gone Fishing (Fui Pescar)”), links para o **Roteiro/Perdíveis do capítulo** e “⚠️ Ver perdível” nas missões ligadas, além do link direto `#/missoes?missao=<id>` |
| **Perdíveis** | **28 prazos dos Capítulos 1, 3 e 4** (Cap. 2 e 5 explicam que nada é perdível), filtro por capítulo, status clicável (pendente → feito → perdido), link direto `#/perdiveis?item=<id>`, `?cap=N`, atalhos para Roteiro/Missões do capítulo e “🎯 Ver missão” nos itens ligados a uma missão (Bad Driver!, Shayna, Get Shirley’s Rum…) |
| **100%** | **Checklist de 100% interativo**: 8 contadores (WAiNK 200, 100 espécies, 18 meditações, 30 legíveis, 8 garagens, 15 caçadas do Bret, 8 strands e 8 cofres de banco) + 4 marcos manuais de pós-jogo (zerar o Cap. 5, 61 cheats, *A Long Road*, platina), com percentual proporcional e tudo salvo no perfil; resumo automático dos carros do Randy, missões principais e passos do roteiro |
| **Randy** | **Carros do Randy**: os **22 veículos** da cadeia (Zorrusso, 18 da Wish List/board e as chamadas especiais Coquette D10, Mamba GT e Thrax), **todos com foto local**, além de **onde encontrar**, **pino no mapa** (22 pinos dourados), **pagamento**, **dicas de roubo** passo a passo e botão “Marcar como entregue” (progresso salvo, filtros Todos/Pendentes/Entregues). Inclui as regras da cadeia (Key Cloner, WAiNK, rastreador avançado, Leonida Auto World, áreas de caça, spawns) e as recompensas (Supply & Demand, Capital Offense, Domestic Timbers, Rastreador Avançado) |
| **Mapa** | **Mapa interativo de Leonida** sobre o **mapa limpo em alta resolução** (5374×7498, na resolução nativa do master: pôster “The Great State of Leonida” sem moldura, grade, legenda, selo, título e bússola) com os **981 lugares** (dados CC BY 4.0 do gtadb.org via gta6-game.org) e os **22 carros do Randy** como losangos dourados (tracejado = pino aproximado): arrastar, pinça/roda/botões de zoom, busca com sugestões, 11 categorias + **8 filtros de serviço** (oficinas/Pay ’n’ Spray, armas, bancos/BuckMe, garagens, roupas/barbearia, polícia, hospitais, receptadores) + chip “Carros do Randy”, atalhos do guia, detalhe do lugar/carro, **Copiar link** e links diretos (`#/mapa?place=L16`, `#/mapa?pin=randy-thrax`, `#/mapa?randy=1`). Quando você aproxima o zoom ou filtra uma categoria/serviço, os pinos mostram o **ícone da categoria** (cama, carrinho, ônibus, estrela…) e o losango do Randy ganha um carro; clicar em um pino abre um **balão ancorado** com nome, categoria, região e ações rápidas. Os **chips de categoria e de serviço** mostram os mesmos ícones (grade em “Todos”, carro em “Carros do Randy”, chave/mira/cartão/escudo/cruz… nos serviços), as sugestões da busca trazem o ícone colorido do lugar e o zoom vai até **250%** da imagem (botões +/− em passos de 1,8×). **Mapa 2.0:** filtros de **categoria + serviço combinados**, filtro **“Só não encontrados”** (esconde lugares encontrados e carros já entregues), memória de filtros/zoom/posição durante a sessão, **tela cheia** (⛶, sai com Esc), ajuda recolhível, atalhos do guia abaixo do mapa e busca por teclado incluindo **carros do Randy** |
| **Garagem** | Botão **＋ Adicionar carro** abre o catálogo com **132 veículos** (os 16 originais + 116 do catálogo extra) com foto local, ano, classe e **porta-malas já preenchido** (campo Storage do GTABase); cada carro vira o cartão completo com controle de bolsas (− / + e valor), remoção, totais, ordenação, busca e calculadora de transporte (maior porta-malas + 4 na mão). A garagem começa vazia: cada um adiciona os carros que tem |
| **Loot** | Onde estão as bolsas, para quem vender (Tyrone × Yasmani), dicas e avisos de bolsa mista |
| **Dinheiro** | Carteira, conta corrente e Family Savings com barra até US$ 2.000.000; taxas do Abe (75k do Cap. 4 e reserva de 150k do Cap. 5) |
| **Final** | Nível de relação (meta 4/4 Hot Together), Perfil Criminal de Jason e Lucia, checklist do melhor final e **Verificador de escolhas** (6 decisões que pesam no Perfil + estátua do Halifax, com veredito “Perfil limpo ✓ / Parcial / Atenção” e links para as missões) |
| **Saves** | Os 5 saves manuais recomendados + diário dos seus saves |
| **Extras** | **Cofres, keypads e senhas** com botão copiar (0420, 7700, 6823, 6969, 0300, 1122, 8046, 1965, 9256, **0104 do Donovan Banks & Co.**, 4124, 4444, laptop da Vanessa, 92665, 3718), **perdíveis por capítulo** (1 a 5), **regras de ouro**, **desbloqueios que valem ouro**, fatos de 100% e **pós-jogo** (61 cheats, *A Long Road* e saves) com **Copiar resumo** |
| **Configurações** | Tudo o que é do app em uma aba (rota interna `#/backup`, com atalhos `#/config`, `#/configuracoes` e `#/ajustes`), com atalhos para cada seção: **🎨 Ajuste de tela** (zoom da interface de **80% a 150%**, passo 5%, padrão 100%, botões A−/A+, barra e “Voltar ao padrão”, salvo por aparelho), **👤 Conta e perfis** (até 8 perfis neste navegador: trocar, criar, renomear, duplicar e excluir), **💾 Backup do save** (baixar/copiar/importar JSON, **link de transferência** gzip + base64url no hash, **Compartilhar link** via Web Share API), **⚙ Save** (configurar/recomeçar do zero), **📲 Instalar app** (instruções do PWA) e **ℹ Sobre & fontes** (versão/build) |

### Busca global 2.0 e links diretos
- Botão **Buscar** no topo (atalhos **`/`** e **Ctrl/Cmd+K**), além do botão no Início. Procura em **lugares do mapa**, **carros do Randy**, **missões** (pelo nome original e pela tradução em PT), **perdíveis**, **passos do roteiro**, **cofres/senhas** e nas **escolhas do verificador de finais**, sem acentos e ignorando maiúsculas; navegação por **↑/↓**, **Enter** e **Esc**.
- **Filtros por tipo** no topo do diálogo: Tudo, Lugares, Randy, Missões, Perdíveis, Roteiro, Cofres e Escolhas. As **Buscas recentes** (últimas 6, salvas em `leonida-hq:busca:recentes:v1`) aparecem com a busca vazia e têm botão **Limpar**.
- Resultados de lugares trazem a indicação **“abrir no mapa”**; cada resultado abre a aba certa já com o item destacado: `#/mapa?place=L16`, `#/randy?car=randy-thrax`, `#/missoes?missao=vcia-takedown`, `#/perdiveis?item=c3-montys-pistol`, `#/roteiro?cap=1&passo=c1-35`, `#/extras?secao=cofres&q=0104` e `#/final?escolha=hey-arnold`.

### Nomes das missões em PT-BR
- Os **162 nomes de missões** aparecem como **Original (Tradução livre em PT-BR)**: “Gone Fishing (Fui Pescar)”, “VCIA Takedown (Queda da VCIA)”, “The End of the Road (O Fim da Estrada)”. Nomes próprios/marcas e os que já estavam em português ficam sem parênteses (Feng Shui, J, Yasmani, Junte-se ao Billy em serviço, Piccia Dragon Gate Furia).
- A tradução é uma **adaptação de fã, não oficial** (a Rockstar não divulgou nomes em PT-BR); parênteses internos viram travessão para não aninhar: “Bad Driver! (Find Felipe) (Motorista Ruim! — Encontrar Felipe)”.
- Onde aparece: lista de **Missões**, **busca global**, **Início** (missões já feitas), **Final** (missão de cada escolha), **Perdíveis** (link da missão ligada) e “Próxima pendente”. A busca de Missões e a global aceitam tanto o inglês quanto o português (“Fui Pescar” acha Gone Fishing).
- Dados em `src/data/missionNames.ts` (`MISSION_NAMES_PT`, `missionNamePt`, `missionPt`).

### Link de transferência
- Em **Configurações → Backup do save → Copiar link de transferência**, o save inteiro é compactado (`gzip` + `base64url`) e colocado no trecho depois de `#` (`#/backup?perfil=1.…`). Esse trecho **não é enviado a servidor nenhum**.
- Ao abrir o link em outro aparelho/navegador, o app mostra o resumo (passos, carros, Randy e % do checklist) e só altera o save depois de confirmar: **Importar este backup** substitui o perfil ativo; **Importar como novo perfil** mantém os perfis atuais e cria um novo já configurado. Na primeira visita, o assistente não cobre a tela de importação.
- Em navegadores compatíveis (principalmente celulares), aparece o botão **📤 Compartilhar link**, que envia a mesma URL pelo compartilhamento nativo (Web Share API). O link é prático para celular ↔ PC; para guardar uma cópia duradoura, prefira o arquivo `.json`.

### Perfis neste navegador
- Em **Configurações → Conta e perfis → Perfis neste navegador** dá para guardar **até 8 perfis independentes** no mesmo aparelho. Cada um tem o próprio roteiro, garagem, checklist de 100%, missões/perdíveis, mapa e novidades vistas.
- O perfil **ativo** aparece no Início como pill **“👤 nome · trocar”** (link para `#/backup?secao=perfis`) e é o que vale em todas as abas, no backup JSON e no “Copiar link de transferência”.
- **Novo perfil** cria um “Save N” zerado e abre o assistente “Configurar meu save”. Também dá para **renomear** (nomes únicos, até 32 caracteres), **duplicar** (cópia profunda, já ativa — útil para testar finais alternativos) e **excluir** (com confirmação; nunca o último; se excluir o ativo, outro assume).
- **Recomeçar do zero** e **Importar backup (.json)** agem só no perfil ativo. **Importar como novo perfil** no link de transferência preserva os atuais.
- Compatibilidade: o save único antigo (`leonida-hq:perfil:v1`) vira automaticamente o perfil **“Meu save”**; a chave antiga continua como espelho do perfil ativo.

### Mapa 2.0: ícones, balão, filtros e tela cheia
- **Pinos:** cada lugar é um ponto colorido pela categoria. Quando a lista visível tem até **260 lugares** (filtro de categoria, serviço ou “Carros do Randy”) **ou** o zoom passa de **42%**, os pinos crescem e mostram o **ícone da categoria** (cama = hotéis, carrinho = lojas/serviços, ônibus = transporte, estrela = pontos turísticos, mala = comércios, prédio = serviços públicos, casa = safehouses, restaurante = comida, bandeira = lazer, prédio residencial = residências, círculo = outros). No mapa inteiro os 981 ficam compactos para não amontoar. O lugar selecionado sempre mostra o ícone.
- **Carros do Randy:** losangos dourados (tracejado = pino aproximado); ganham o **ícone de carro** no modo “Carros do Randy” ou a partir de **30%** de zoom. Tocar abre o balão com nome, tipo e pagamento.
- **Balão do pino:** ao clicar/tocar em um pino, aparece um balão ancorado nele com nome, categoria/serviço, região e status; nos carros do Randy mostra tipo e recompensa. Ações rápidas: **Marcar encontrado / Encontrado** (ou **Marcar entregue / Entregue**), **Ver dicas** (Randy), **Detalhes ↓** (rola até o cartão completo) e **✕** para fechar e limpar a seleção. O balão acompanha pan/zoom, fica dentro do mapa (preso às bordas quando preciso) e vira para baixo perto do topo.
- **Ícones nos filtros:** todos os chips de categoria (11 + “Todos” com grade + “Carros do Randy” com carro dourado) e os 8 filtros de serviço (chave = oficinas, mira = armas, cartão = bancos, P = garagens, cabide = roupas/barbearia, escudo = polícia, cruz = hospitais, etiqueta = receptadores) mostram o ícone; as sugestões da busca do mapa também usam o ícone colorido da categoria.
- **Mais zoom:** o máximo subiu de **120%** para **250%** do master (5374×7498; até 120% fica nítido em telas 1×, acima disso é *overzoom* para enxergar quadras e ruas, sem trocar a imagem). Os botões **+/−** (e as teclas `+`/`−`) ampliam em passos de **1,8×**; escolher um lugar pela busca/atalho foca a **30%** de zoom. A roda do mouse e o gesto de pinça continuam livres.
- **Legenda:** refeita com os mesmos ícones coloridos das categorias (inclusive o carro do Randy).
- **Filtros combinados:** categoria e serviço agora somam (ex.: *Serviços públicos* + *Polícia* → 6 lugares). Clicar num serviço não desliga mais a categoria; clicar em “Todos” limpa os dois. Quando a combinação não tem lugares, o mapa mostra “Nenhum lugar combina esses filtros” com o botão **Limpar filtros**.
- **Só não encontrados:** o chip com ícone de olho cortado (ao lado das categorias) esconde os lugares já marcados como encontrados e os carros do Randy já entregues; no modo “Carros do Randy” vira **“Só não entregues (N)”**. A contagem do chip mostra quanto falta. Se você buscar/selecionar um item já encontrado com o filtro ligado, ele ainda aparece selecionado para o balão.
- **Memória da sessão:** filtros, zoom e posição ficam guardados em `sessionStorage` (`leonida-hq:mapa:ui:v1`) — ao trocar de aba e voltar ao Mapa (ou recarregar) ele reabre igual. O modo “Carros do Randy” (`?randy=1`) não é restaurado pelo link comum `#/mapa`; a seleção/balão também não.
- **Tela cheia e ajuda:** o botão **⛶** (ou `Esc` para sair) transforma o cartão do mapa em tela cheia fixa (mapa ocupa 100% da tela, atribuição/atalhos escondidos, scroll da página travado); “Detalhes ↓” no balão sai da tela cheia e rola até o cartão. O texto “Como usar o mapa” virou um bloco recolhível (aberto no desktop, fechado no celular) e os **Atalhos** do guia foram para baixo do mapa, para o mapa aparecer mais cedo no celular.
- **Busca do mapa:** aceita lugares, áreas, serviços e **carros do Randy**; navegação por **↑/↓**, **Enter** abre a sugestão ativa e **Esc** fecha a lista. Digitar “Thrax”, por exemplo, leva ao carro e abre o balão.
- **Roteiro e Missões:** **Ir para o próximo pendente** (Roteiro) e **Ir para a próxima pendente** (Missões, ordem capítulo → número, pulando feitas/perdidas) destacam e rolam até o item; no capítulo há ainda **Ir para este passo ↓**.

### Configurações e ajuste de tela
- A antiga aba **Backup** virou **Configurações** e concentra tudo o que é do app: **Ajuste de tela**, **Conta e perfis**, **Backup do save**, **Save**, **Instalar app** e **Sobre & fontes**. O topo traz atalhos (chips) que rolam direto para cada seção; a conta é local (perfis deste navegador).
- **Ajuste de tela:** barra deslizante + botões **A− / A+** (passo de 5%), faixa **80% a 150%**, padrão **100%** e botão **Voltar ao padrão (100%)**. O zoom (`document.documentElement.style.zoom`) vale para **todo o app**, inclusive o mapa, e vale em todas as abas.
- É uma preferência **por aparelho/navegador**, salva em `localStorage` na chave `leonida-hq:escala:v1` (não vai para o backup nem para o link de transferência). O valor é validado (número entre 80 e 150, arredondado para múltiplo de 5; qualquer outra coisa cai em 100%).
- Para a tela não abrir no tamanho errado e “pular” depois, o zoom salvo é aplicado por um script inline no `<head>` do `index.html` **antes do React/CSS** e reforçado em `src/main.tsx` antes do primeiro render. Lógica em `src/lib/escala.ts` (`lerEscala`, `aplicarEscala`, `salvarEscala`, `normalizarEscala`).
- Rotas: `#/backup` continua sendo a rota interna (links de transferência `#/backup?perfil=…` e `#/backup?secao=perfis` seguem válidos) e `#/config`, `#/configuracoes` e `#/ajustes` levam à mesma aba.

### Desempenho, PWA e instalação
- **Chunks por rota:** todas as abas (Início, Roteiro, Missões, Perdíveis, 100%, Randy, Garagem, Loot, Dinheiro, Final, Saves, Extras, Configurações), o **Mapa**, a **Busca global** e o **assistente** carregam sob demanda com `React.lazy`/`Suspense`. O JS principal caiu de ~570 KB (166 KB gzip) para **~395 KB (~118 KB gzip)** e abrir uma aba baixa só o chunk dela (ex.: abrir a Garagem não baixa o Mapa). O service worker continua precacheando tudo para funcionar offline (183 entradas, ~5,39 MiB).
- **Atualização visível:** quando há nova versão do service worker, além do toast aparece um botão **“⟳ Atualizar”** no topo (pulsando; só o ícone em telas estreitas). O app verifica atualização ao voltar para a aba (`visibilitychange`), ao ganhar foco e a cada 30 min.
- **Instalar o app:** além do botão **Instalar** no topo quando o navegador dispara `beforeinstallprompt`, o Início mostra um banner **“📲 Instale o Leonida HQ”** com botão **Instalar app** (Chrome/Edge) ou a instrução “Compartilhar → Adicionar à Tela de Início” no iPhone/iPad. O banner some ao instalar ou em **Agora não** (lembrado em `leonida-hq:instalar-dica:v1`) e não aparece se o app já está aberto em modo standalone.

### Verificador de escolhas e finais
- Na aba **Final**, a seção **“Decisões que pesam no Perfil Criminal”** cataloga **7 escolhas**: 6 de Perfil (`Hey Arnold!`, `Bad Driver!`, `Close Surveillance`, `Delivery Method`, `Power Play` e `VCIA Takedown`) + 1 de história (a estátua do Halifax em `Dubious Provenance`).
- Cada decisão tem duas opções (**limpa** ou **dura**, com o efeito descrito) e um botão **Limpar**; clicar de novo na opção ativa também limpa. O botão **Ver missão** abre a missão destacada.
- O **veredito** olha só as 6 escolhas de Perfil: **“Perfil limpo ✓”** (todas limpas), **“Parcial”** (faltam registrar), **“Atenção: escolhas duras”** (lista as duras e lembra de recarregar um save anterior se ainda estiver antes do capítulo) ou **“Sem escolhas registradas”**. A escolha da estátua aparece à parte (“estátua com você / resolvida / sem registro”).
- As escolhas ficam em `profile.choices` (só ids e lados conhecidos), viajam no backup JSON e no link de transferência; perfis antigos ganham `choices: {}`. Também aparecem na **busca global** (tipo “Escolha”) e abrem `#/final?escolha=<id>` já com a decisão destacada.

### Como funciona o “Configurar meu save”
- **Novo jogo (começar do zero):** perfil limpo — roteiro no Capítulo 1, garagem vazia, dinheiro zero.
- **Já estou jogando:** escolhe o capítulo e o último passo concluído (os capítulos anteriores são marcados como concluídos, o resto fica pendente), seleciona os carros que já tem no catálogo (com foto e porta-malas) e, opcionalmente, informa dinheiro, relação e perfis. Tudo pode ser ajustado depois nas abas.
- **Importar backup (.json):** restaura um backup exportado no próprio app (para trocar de aparelho/navegador).
- O assistente também pode ser reaberto em modo edição: recria roteiro, garagem (mantendo bolsas dos carros mantidos), dinheiro e final, sem mexer em missões, perdíveis, checklist de 100%, diário de saves nem marcações do mapa.

## Rodar localmente

```powershell
npm.cmd install
npm.cmd run dev        # http://localhost:5183
npm.cmd test           # 76 testes da lógica (vitest)
npm.cmd run build      # gera dist/
npm.cmd run preview    # http://localhost:4182
```

Portas reservadas: **dev 5183 · preview 4182** (registradas em `MANUAL_IA_UTEIS/01-inventario-de-projetos.md`).

No build do GitHub Pages o workflow define `BASE_PATH=/leonida-hq/` (o `vite.config.ts` lê a variável). Localmente fica `/`.

## Dados e privacidade

- Chaves do `localStorage`: **`leonida-hq:perfis:v1`** (container `{ version: 1, activeId, profiles: [{ id, name, createdAt, updatedAt?, profile }] }` com todos os perfis), **`leonida-hq:perfil:v1`** (espelho do perfil ativo, mantido por compatibilidade) e **`leonida-hq:escala:v1`** (ajuste de tela deste aparelho, 80–150, padrão 100), além de `leonida-hq:busca:recentes:v1`, `leonida-hq:instalar-dica:v1` e `leonida-hq:mapa:ui:v1` (sessão).
- Nada é enviado para servidor; o app não tem backend.
- O perfil guarda: `setupDone` (se o assistente de configuração já foi concluído/pulado), `steps` (roteiro dos 5 capítulos; o Cap. 4 mantém as chaves antigas `"1".."43"`), `garage` (bolsas/valores por carro), `myCars` (carros da garagem, inclusive os do catálogo), `mapFound` (lugares marcados no mapa), `randyDone` (ids dos carros do Randy entregues), `missions`/`missed` (todos os capítulos), `checklist` (contadores `{ counters: { id: valor } }` e marcos `{ checks: [ids] }` do 100%), `choices` (`{ idDaDecisão: 'clean' | 'harsh' }` do verificador de escolhas), `seenVersion` (última versão do changelog marcada como vista), `money`, `relationship` e `saves`.
- **Primeira visita:** nenhum dado de outra pessoa é exibido — o perfil nasce zerado (`setupDone: false`) e o assistente **Configurar meu save** abre por cima. “Começar do zero” mantém tudo limpo e marca `setupDone: true`; “Já estou jogando” marca capítulos/passos, carros, dinheiro, relação e perfis (e as missões principais dos capítulos anteriores como feitas); “Importar backup” restaura um `.json` exportado pelo próprio app.
- **Reabrir o assistente:** em Início ou Configurações (modo edição); vale para o perfil ativo. Ele recria roteiro, garagem (mantendo bolsas dos carros mantidos), dinheiro e final; missões, perdíveis, checklist de 100%, diário de saves e mapa ficam como estão.
- Compatibilidade: perfis antigos (sem `setupDone`/`myCars`/`checklist`) carregam direto, sem assistente, continuam com os 16 carros originais e ganham checklist vazio; missões novas ausentes em perfis antigos são derivadas pelo capítulo do roteiro. Um save único antigo vira o perfil “Meu save” ao carregar; se o container `perfis:v1` estiver corrompido, o app tenta o espelho `perfil:v1` e, em último caso, começa zerado. A importação é validada e saneada (`validateProfile` em `src/lib/logic.ts`).
- Trocar de navegador/aparelho ou limpar os dados do navegador **não** leva o progresso junto — use **Configurações → Backup do save → Baixar backup (.json)** e depois **Importar backup**, ou **Copiar link de transferência** e abra o link no outro aparelho (confirme a importação). O link de transferência usa `CompressionStream` (gzip) com fallback sem compressão (`0.`) e valida/saneia o perfil ao abrir.

## Estrutura

```
LEONIDA_HQ/
├─ .github/workflows/deploy.yml   # push em main → testes → build → GitHub Pages
├─ public/
│  ├─ carros/                     # 16 fotos dos veículos originais (© Rockstar Games)
│  ├─ carros-catalogo/            # 116 fotos do catálogo extra, 640×360 webp (~940 KB)
│  ├─ carros-randy/               # 13 fotos extras dos carros do Randy (640×360 webp, ~95 KB)
│  ├─ mapa/leonida-mapa.webp      # mapa limpo em alta resolução (5374×7498, ~2,6 MB)
│  └─ icons/                      # ícones do PWA (192, 512, maskable, apple-touch)
├─ src/
│  ├─ data/
│  │  ├─ cars.ts / catalog.ts / allCars.ts   # 16 originais + 116 do catálogo + resolução
│  │  ├─ steps.ts / roadmap.ts               # Cap. 4 (43 passos) + roteiro 1–5 (147)
│  │  ├─ missions.ts / missionsChapters.ts   # Cap. 4 (51) + Cap. 1, 2, 3 e 5 → 162 missões
│  │  ├─ missionTips.ts                      # dicas “Como fazer” de cada missão do Cap. 4
│  │  ├─ missionNames.ts                     # traduções livres PT-BR dos nomes das missões (exibidas entre parênteses)
│  │  ├─ missables.ts / missablesChapters.ts # perdíveis do Cap. 4 + Cap. 1 e 3 (28 itens)
│  │  ├─ progress100.ts                      # contadores, marcos e cálculo do checklist de 100%
│  │  ├─ choices.ts                          # verificador de escolhas/finais: 7 decisões + resumo/veredito
│  │  ├─ changelog.ts                        # histórico de versões exibido no cartão “Novidades”
│  │  ├─ randy.ts                            # 22 carros do Randy: localização, pino, pagamento e dicas de roubo
│  │  ├─ places.ts / mapMeta.ts              # 981 lugares, coordenadas calibradas, categorias, ícones SVG dos pinos e filtros de serviço
│  │  ├─ extras.ts / fences.ts / savePoints.ts
│  │  └─ seed.ts                             # perfil zerado (novo jogador) + perfil do autor (só testes/legado)
│  ├─ lib/logic.ts                # funções puras (testadas): totais, transporte, dinheiro, validação
│  ├─ lib/setup.ts                # regras do assistente: stepsUpTo, buildSetupProfile, initialSetupFromProfile
│  ├─ lib/search.ts               # índice e busca global (lugares, missões, perdíveis, roteiro, Randy, cofres, escolhas)
│  ├─ lib/transfer.ts             # link de transferência do save (gzip + base64url no hash) + validação
│  ├─ lib/profiles.ts             # perfis: normalização, nomes únicos, criar/duplicar/renomear/excluir (puro)
│  ├─ lib/storage.ts              # load/save do container de perfis + espelho do ativo (migra save antigo)
│  ├─ lib/escala.ts               # ajuste de tela: lê/aplica/salva zoom 80–150% por aparelho (normalizarEscala)
│  ├─ state/ProfileContext.tsx    # estado único dos perfis + perfil ativo + ações
│  ├─ pages/                      # uma página por aba (inclui Randy.tsx, Progress100.tsx, Map.tsx e Extras.tsx)
│  └─ components/                 # Rich, MoneyInput, CarPicker, SetupWizard, ChangelogCard, GlobalSearch, ProfileManager
├─ tests/logic.test.ts            # 76 testes (vitest)
└─ scripts/gen-icons.ps1          # gera os ícones do PWA sem dependências
```

## Fontes e licenças

- **Roteiro e guias**: PowerPyx, GTABase, gta6-game.org (Capítulos 1, 2, 3, 4, 5), IGN, Dexerto, ClickBait GamePlay, entre outros guias de comunidade citados na aba Configurações.
- **Catálogo de veículos**: GTABase (`https://www.gtabase.com/gta-6/vehicles/`, páginas de cada veículo, campo **Storage** para porta-malas) — 116 veículos terrestres com capacidade listada, incluindo edições especiais (“Standouts”). Fotos © Rockstar Games, redimensionadas para 640×360 webp e usadas para referência pessoal. Veículos sem o campo Storage no GTABase não entraram no catálogo extra.
- **Mapa**: a **imagem de base** é o pôster “The Great State of Leonida” em alta resolução (arquivo `Leonida_Map_Poster_Printable.jpg`, 5775×7900, fornecido pelo autor do projeto na pasta `GTA 6`). Ele foi **tratado** pelo script `GTA 6/ferramentas-mapa/preparar-master.mjs` (CMYK→sRGB por ICC, recorte da moldura, remoção das linhas de grade e clonagem de oceano sobre legenda, selo, título e bússola), gerando um master 5374×7498; o app usa esse master em `public/mapa/leonida-mapa.webp` (5374×7498, WebP q76, ~2,6 MB) e o zoom máximo é 250% da imagem (até 120% fica nítido em telas 1×; acima disso é overzoom para aproximar quadras e ruas). Os **981 lugares e coordenadas** são do **GTA VI Landmarks Data (CC BY 4.0)** — https://map.gtadb.org, por gtadb.org e a GTA VI Mapping Community, via gta6-game.org; recorte, categorias em português e nomes de exibição foram modificados. **Calibração (v0.10.0):** o gta6-game.org posiciona os pinos em tiles georreferenciados com Leaflet CRS.Simple (`transformation = (1/32, 512, -1/32, 512)`; no z2, 1 px = 8 m, tile `tx,ty` cobre `x = 8·(tx·256 − 2048)` e `y = 8·(2048 − ty·256)`). A pirâmide z2 do site (`/tiles/2/{x}_{y}.webp`, tiles 2..9 × 2..12 → 2048×2816) foi montada e registrada no master por casamento de máscaras de água/terra em 54 marcos costeiros (busca local + ajuste afim robusto; erro mediano ~2 px no master, p90 ~4 px), resultando na transformação afim direta metros do jogo → pixels do master 5374×7498: **`u = 0,375136·x − 0,0000033·y + 4042,61`** e **`v = −0,0000507·x − 0,375311·y + 4049,46`**. Os tiles do site foram usados só para aferir a calibração (não são distribuídos nem incorporados ao app); a arte exibida continua sendo o pôster tratado. A atribuição aparece no rodapé do mapa e na aba Configurações.
- **Pasta `mapa_gta_render` (análise, não usada)**: a pasta contém uma página salva do **MapGenie** (`leonida.html` + `leonida.json`, 8,6 MB: 4.275 locais em 149 categorias) com tiles `day-v2`/`night-v3` hospedados no CDN do MapGenie em zoom 8–17 (só no z16 seriam ~65 mil tiles por estilo) e o runtime MapLibre (~800 KB). **Não foi incorporada** ao app: o conteúdo é proprietário (ToS/direitos autorais), dependeria de hotlink do CDN, não funcionaria offline e é pesada demais para um PWA. O que aproveitamos foi o **master limpo do pôster** gerado em `GTA 6/ferramentas-mapa/working/leonida-limpo.png` (feito com o script do próprio autor), que é a nova base do mapa. O MapGenie também bloqueia acesso automatizado (Client Challenge).
- **Carros do Randy**: localizações e dicas compiladas de gta.guide (“Randy’s wish list: all car locations”), Polygon, Guias GTA 6, Lootmapped, Complete GTA 6 (citando Push Square, VGC, PC Gamer e PowerPyx), GameRant e do checklist do Cap. 4 já usado no app. Coordenadas dos pinos: marcadores “Randy’s request” do maps.gta.guide (GTABase) para 16 carros; para Toros e Baller ST-D, coordenadas de lugares do gtadb; para Growler, Neon, Carbonizzare e Cypher, pontos aproximados sinalizados com “pino aproximado”. **Fotos dos 22 carros**: 7 do catálogo local/16 originais (Zorrusso, Toros, Jugular, Gauntlet Hellfire, Dubsta, Banshee, Coquette D10, Growler, Carbonizzare) e 13 novas em `public/carros-randy/` baixadas do GTABase (Infernus ’96, Windsor Drop, Tempesta, Paragon, Jubilee, Itali RSX, Furia, Baller ST-D, Neon, Cypher, Mamba GT, Thrax) e do gta.guide (Vitello), convertidas para 640×360 webp. O jogo tem várias versões de localização conforme o guia — por isso cada cartão lista pistas alternativas.
- **Missões, perdíveis e checklist de 100%**: missões dos Capítulos 1, 2, 3 e 5 compiladas dos guias do gta6-game.org (ordem/checklists inspiradas em PowerPyx e nos guias de cada capítulo); Cap. 4 mantém a checklist própria já usada no app. Contadores de 100% citados pelos guias: 200 scans do WAiNK, 100 espécies com binóculos, 18 meditações, 30 legíveis, 8 garagens compráveis (Little Boxes), 15 caçadas do Bret (Fair Game), 8 strands e 8 cofres de banco do Cap. 4 (≈ US$ 65–205 mil cada). Depois dos créditos do Cap. 5 abrem os 61 cheats e o checklist “A Long Road” (os códigos dos cheats ficam no próprio jogo).
- **Cofres e senhas**: compilados dos guias do gta6-game.org para os Capítulos 1–3, do checklist do Cap. 4 já usado no app e do cofre **0104 do Donovan Banks & Co.** (Peacock Bay, Vice City — job de joias do Yasmani depois de Boobie Time; gta6safecode.com, gamitu.com, gamerant.com).

Nomes de missões, capacidades e valores podem mudar com atualizações do jogo — em caso de divergência, vale o que aparece na tela (WAiNK, lista de História, mapas).
