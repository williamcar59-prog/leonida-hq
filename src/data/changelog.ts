export interface ReleaseNote {
  version: string
  date: string
  title: string
  items: string[]
}

/** Novidades por versão — exibidas no cartão “Novidades” do Início. */
export const CHANGELOG: ReleaseNote[] = [
  {
    version: '0.24.0',
    date: '24/12/2026',
    title: 'Menu rápido de códigos (🔐 no topo / Alt+K): 53 cofres, portas e senhas a um toque de qualquer aba',
    items: [
      'Novo menu rápido de códigos: o botão 🔐 Códigos no cabeçalho (ao lado de Buscar) e o atalho Alt+K abrem, de qualquer aba, um diálogo com os 53 códigos/pistas da folha de senhas + guias sem sair da tela em que você está. O componente QuickCodes.tsx carrega sob demanda (React.lazy), então não pesa no bundle inicial.',
      'No diálogo dá para filtrar por texto (código, local, grupo, dica ou código alternativo — ex.: 23554, CLEAVES, 010317, 789987, “porta do escritório”, “Yasmani”, “Interior”) e por grupo nos chips Todos (53) + 6 grupos (Port Gellhorn, Vice City, História, Interior e costa, Yasmani, Treasure Island). Cada linha mostra badge, local, dica, † (reportado) e botão Copiar (os códigos alternativos têm Copiar próprio); Belpoint aparece como “LER DICA NO JOGO” e o disjuntor como ação “Ligar a energia”. O botão “Abrir lista completa em Extras →” fecha o menu e vai para #/extras?secao=cofres.',
      'Acessibilidade e mobile: role=dialog/aria-modal, foco no campo de filtro ao abrir, Esc/✕/clique no fundo fecham, scroll do fundo travado, chips roláveis e linhas sem overflow; no celular o botão do topo fica só com o ícone. A lógica de filtro foi centralizada em src/lib/codes.ts (normalizeCodeText, matchesSafeCode, filterSafeCodes, safeCodeHaystack) e também é usada pelos destaques da aba Extras; safeCodeGroups ganhou o rótulo curto short para os chips.',
      'Testes: filtro do menu por código/local/grupo/dica/alternativos (102 testes) + QA novo (qa22) cobrindo botão no topo, Alt+K, 53 linhas/6 chips, filtro por texto e grupo, cópia de código e alternativo, †, pista/ação, estado vazio, link para Extras, Esc/✕/fundo, bloqueio de scroll, sem overflow e mobile.',
    ],
  },
  {
    version: '0.23.0',
    date: '24/12/2026',
    title: 'Cofres, portas e senhas: guia com 53 códigos em 6 grupos (folha de senhas por local + enigma de Treasure Island)',
    items: [
      'A aba Extras → “Cofres, keypads e senhas” agora reúne 53 entradas em 6 grupos: Port Gellhorn (4), Vice City (14), História e missões (7), Interior de Leonida e costa (15), Jobs do Yasmani (9) e Enigma de Treasure Island — Posto de Pelican Valley (4). A base é a folha de senhas enviada pelo usuário (senhas_portas_e_cofre.jpeg, 45 combinações por local + o painel do Enigma de Treasure Island), completada com os códigos dos guias dos Capítulos 1–4 que não estavam na folha (Lab Fees 0420/7700, laptop da Vanessa “Muffins – Queen – 15” e garagem de La Perle 92665).',
      'Cada linha traz badge (Kolt, Cofre, Loja, Escritório, Bunker, Casa, Missão, Senha, Job, Pista, Ação), local com a pista de onde achar, código com botão Copiar e, quando existe, código alternativo copiável: Black Eagle Office (031462 no escritório e 789987 na porta) e Presidential Bunker (2975 no interior e 010317 na entrada). Nove códigos marcados com † aparecem com o aviso de reportado/variável (confira a dica no jogo se o seu for diferente); Belpoint Shipwreck vira “LER DICA NO JOGO” (ler dica no jogo) e o disjuntor externo de Treasure Island é uma ação (“Ligar a energia”); o cofre usa 0036 × 2 = 0072 e a porta principal 0212. Atenção: zeros à esquerda importam; códigos de lojas e cofres de banco variam.',
      'Códigos já conhecidos foram detalhados com a localização da folha (Brooks Boatworks armazém principal, La Cascara quarto do tenente, Casa Guardia escritório no andar de cima, Saber Shipping Yard/Facility em Little Cuba/Balsero, Leonida Carrier pelo alçapão do telhado, Drip Drops Apartment 4124, Janjak’s Garage 4444, Donovan Banks 0104 no corredor traseiro etc.) e os 15 códigos dos guias foram mantidos (inclusive o laptop da Vanessa e o 92665). Total: 51 códigos/senhas copiáveis + 1 pista + 1 ação.',
      'Busca global: os 53 códigos entram no índice de cofres (índice 1.564 → 1.602) e são achados por código, local, grupo, dica e códigos alternativos; #/extras?secao=cofres&q=0104 continua abrindo o Donovan Banks & Co. com o zero à esquerda. Testes atualizados (53 entradas, 6 grupos, 9 reportados, alternativos, pista, ação, busca por 23554/CLEAVES/010317/789987 e índice 1.602) e QA novo (qa21) cobrindo grupos, códigos da folha, alternativos, cópia, busca global, link direto, legenda, mobile e sem overflow.',
    ],
  },
  {
    version: '0.22.0',
    date: '24/12/2026',
    title: 'Roteiro e Missões sincronizados: marcar um passo de missão marca a missão como feita (e vice-versa)',
    items: [
      'Corrigido o caso em que a missão era concluída no Roteiro e continuava aparecendo como “Bloqueada” em Missões: novo vínculo `ROADMAP_STEP_MISSIONS` em `src/data/roadmapMissions.ts` liga 118 dos 147 passos do Roteiro a 122 das 162 missões. Exemplos: c1-1 “Gone Fishing” → c1-gone-fishing, c1-24 “Deposit Cash Into BuckMe + Save for the Future” → as duas missões, c2-3 “Girls’ Trip” → c2-girls-trip, c3-33 “The Cartel Heist” → c3-the-cartel-heist, “1” “It’s a Date! + rodada de casal” → its-a-date, “4” “Pagar os 75k do Abe” → pay-abes-fee, “7” “The Last Mile: Passing the Torch” → passing-the-torch, “8” “Backseat Pilot + Pete’s Deliveries” → as duas, “11” “Delivery Day → Collect the Tempesta” → as duas, “12” “Bret / Billy” → as duas, “15” “Blood Sweat and Gear” → blood-sweat-and-gear e c5-5…c5-15 → as 10 missões do Cap. 5. Passos de save manual, checklist, coleta e preparação não entram no vínculo.',
      'Marcar um passo ligado no Roteiro agora grava a(s) missão(ões) como **feita(s)** em `profile.missions`; desmarcar devolve ao status derivado do roteiro (mantendo “perdida” quando era perdida). Na aba Missões, marcar a missão como feita marca o passo ligado no Roteiro (e as missões do mesmo passo, nos passos em lote); desmarcar desmarca o passo e ajusta as outras. As ações passam pelos helpers `applyStepToggle`/`applyMissionStatus` em `src/lib/missionSync.ts`, chamados pelo `ProfileContext` (`toggleStep` e `setMission`).',
      '`resolveMission` passou a considerar a missão feita quando o passo ligado já está marcado, mesmo que o status salvo ainda diga “bloqueada” — assim os perfis já existentes (incluindo quem já tinha marcado o passo) aparecem certos em Missões, no contador de missões principais feitas do Início e no 100%, sem precisar migrar dados. Textos de ajuda do Roteiro e de Missões explicam a sincronização.',
      'Testes: integridade do vínculo (todos os passos e missões existem, capítulos batem, 118 passos e 122 missões ligadas, passos de save/checklist/coleta fora), `resolveMission` com passo marcado, ida e volta das ações (passo → missão, missão → passo, passo em lote, desmarcar, missão perdida, missão sem passo) + QA novo (qa20) cobrindo a sincronização nas duas direções, passo em lote, missão sem passo, persistência/recarregar, contadores do Início/100%, ajuda e mobile.',
    ],
  },
  {
    version: '0.21.0',
    date: '23/12/2026',
    title: 'Nova aba Desafios (80 desafios em 8 categorias) + pinos do mapa com o ícone e a cor do filtro de serviço',
    items: [
      'Nova aba Desafios (no menu, entre 100% e Randy; rota #/desafios, atalhos #/desafio e #/challenges): os 80 desafios de Progresso → Desafios do jogo, 10 em cada uma das 8 categorias (Combate, Criminal, Exploração, Condicionamento, Compras, Esportes, Sobrevivência e Veículos), com nome original em inglês, tradução livre, requisito em PT-BR e dica prática de como fazer.',
      'Metas gerais no topo com barras 0/80: 50 desafios = troféu/conquista One Last Thing; 70 de 80 = exigência do 100%; 80 de 80 libera o cheat do caça Hauners P-996 Lazer. Cada categoria mostra a recompensa de 5 desafios (cheat de veículo) e a de 10, e os cards marcam os 10 mais fáceis (★ Fácil) e os 10 mais difíceis (☠ Difícil) para priorizar ou pular.',
      'Checklist individual salvo no perfil em challengesDone (ids estáveis ch-…; 80 no total), com progresso por categoria (N/10), selos “✓ cheat de 5/10 liberado” e contador “Desafios concluídos” também no resumo automático da aba 100%. O campo viaja no backup JSON e no link de transferência; validateProfile aceita só ids conhecidos e perfis antigos ganham lista vazia.',
      'Filtros: chips das 8 categorias com contagem (0/10), “◌ Só pendentes (N)”, “★ Fáceis (10)”, “☠ Difíceis (10)” e “Limpar filtros”; guia recolhível “Como funcionam os desafios e as recompensas” com as 8 recompensas de categoria; links diretos #/desafios?item=<id> (busca global) e #/desafios?cat=<categoria>.',
      'Busca global ganhou o filtro “Desafios” (11 tipos no total; índice 1.564 itens: 80 desafios novos) e acha por nome EN/PT, requisito e dica; o Início ganhou o atalho “Desafios” na grade Explorar e a aba 100% o cartão de resumo “Desafios concluídos (50 = troféu · 70 = 100%)”. Fontes: PowerPyx (GTA 6 All Challenges Guide), AlcastHQ e MetaForge.',
      'Pinos do mapa com o ícone do filtro: cada serviço agora tem ícone e cor próprios iguais aos do chip do filtro (chave = Oficinas/Pay ’n’ Spray, mira = Armas/Ammu-Nation, cartão = Bancos/BuckMe, P = Garagens e pátios, cabide = Roupas/barbearia/tatuagem, escudo = Polícia, cruz = Hospitais e clínicas, etiqueta = Receptadores/penhores). Antes todos os lugares de “Lojas e serviços” usavam o mesmo carrinho; agora cada pino de serviço mostra o desenho certo (data-svc/data-icon no SVG) e os chips de Serviços ganharam a mesma cor. Com um filtro de serviço ativo, todos os pinos visíveis usam o ícone/cor desse filtro; sem filtro, cada lugar usa o serviço dele e, se não for serviço, o ícone/cor da categoria. O balão, os detalhes (ícone + “categoria · serviço”), a miniatura do mini-mapa e as sugestões da busca do mapa seguem o mesmo ícone/cor.',
    ],
  },
  {
    version: '0.20.0',
    date: '23/12/2026',
    title: 'Mapa 3.0: imagens nos detalhes (mini-mapa, foto do carro e zona de caça), favoritos com notas, rota dos favoritos e agrupamento por região',
    items: [
      'Imagens nos detalhes do mapa: cada lugar selecionado agora mostra uma miniatura do mapa ao redor do pino (recorte do mapa de Leonida em canvas, 440×220, com o pino colorido da categoria e a legenda “Local aproximado · mapa Leonida”). Os carros do Randy mostram a foto local do carro + a miniatura do local; as caças do Bret mostram a miniatura da zona de caça com o círculo tracejado; os pontos de fauna têm miniatura com o pino da cor do habitat. Nenhuma imagem nova é baixada: as miniaturas usam o mapa e as fotos que o app já tinha.',
      'Favoritos e notas pessoais: nos detalhes de qualquer lugar, carro do Randy, caça ou ponto de fauna há o botão “☆ Favoritar” (vira “★ Favorito — remover”, com a posição “parada #N da rota”) e um campo de nota de até 280 caracteres com “Salvar nota”, “Limpar nota” e o aviso “Nota salva ✓”. Tudo fica no perfil em mapFav (ids L…, randy-…, deck-/leg-… e os 30 pontos de fauna; a ordem é a ordem dos favoritos) e mapNotes; validateProfile saneia ids/textos, perfis antigos ganham [] e {}, e os dois campos viajam no backup JSON e no link de transferência.',
      'Modo Favoritos: o chip “★ Favoritos (N)” (ao lado de Fauna e Agrupar) mostra só os itens favoritados — lugares, carros do Randy, caças e pontos de fauna juntos —, aceita “Só pendentes (N)” e liga a rota numerada. Acesso direto por #/mapa?fav=1; quando não há favoritos ou todos já foram concluídos aparecem avisos com botão de sair/mostrar todos.',
      'Rota dos favoritos: com 2 ou mais favoritos, o mapa desenha uma linha tracejada dourada ligando os pontos na ordem em que foram favoritados e numera cada parada (1, 2, 3…). Sem nada selecionado no modo Favoritos, o cartão de detalhes lista “🧭 Rota dos favoritos (N paradas)” com botões que selecionam cada parada.',
      'Agrupamento por região: novo chip “Agrupar por região” (desligado por padrão). Com ele ligado e zoom abaixo de 20%, os pinos de lugares visíveis são agrupados por bairro/área (p.a) em círculos com a contagem (ex.: 46 grupos em vez de 981 pinos, com “agrupado por região” no hint); tocar/ clicar num grupo aproxima para 30% centralizado na região e os pinos individuais reaparecem. Funciona junto com categoria/serviço/pendentes e não interfere no modo normal nem no agrupamento de caças/fauna/favoritos.',
      'Ajuda do mapa atualizada (miniaturas, favoritos, notas, rota e agrupamento). Testes: unidade para os 30 ids de fauna no mapa/isFaunaSpotId/isMapEntityId, validação de mapFav/mapNotes e round-trip de transferência com favoritos e notas (90 testes) + QA novo (qa18) cobrindo miniaturas (canvas e fotos), favoritos/notas em lugar, carro, caça e fauna, modo favoritos, rota numerada, agrupamento por região, busca, persistência e mobile.',
    ],
  },
  {
    version: '0.19.0',
    date: '23/12/2026',
    title: 'Caças 2.1: qualidade da carcaça (Pristine/Good) por animal, filtro “Só Pristine” e rota sugerida por região',
    items: [
      'Qualidade da carcaça por animal: cada um dos 38 animais dos Target Decks ganhou os botões P (Pristine/perfeita) e G (Good/boa), e os 11 lendários ganharam “💎 Pristine” e “✓ Good”. O resultado fica salvo no perfil em huntQuality (ids animal-… e leg-…), aparece como selo no card (Pristine em azul, Good em verde) e pode ser trocado ou limpo clicando de novo no botão ativo.',
      'Registrar P ou G já marca a caça como feita (e conclui o deck ou o lendário quando for o último animal); desmarcar a caça (checkbox, botão do deck ou do lendário) limpa a qualidade correspondente. O campo huntQuality viaja no backup JSON e no link de transferência; validateProfile aceita só ids e valores conhecidos e perfis antigos ganham {}.',
      'Na aba Caças, o hero ganhou o 4º indicador “Pristine nos decks (melhor resultado) 0/38” e o grupo Qualidade traz o filtro “💎 Só Pristine (N)” (decks e lendários com pelo menos um resultado Pristine) com a contagem “X P · Y G nos 38 animais dos decks”; “Limpar filtros” também desliga o filtro de qualidade.',
      'Rota sugerida por região em 7 paradas para os 15 Target Decks: 1) Port Gellhorn e Frogswater [Deck 4], 2) Buckskin Swamp e Pelican Valley [3, 5], 3) Kelly River, Gullet Marsh e Lago Leonida [12, 7, 10], 4) Emerald Springs e norte de Belville [15, 14], 5) Mount Kalaga e Lummox [2, 1, 8], 6) Cottonmouth Lake, Grassrivers e Hamlet [6, 11], 7) Leonida Keys e Capri [9, 13]. O grupo “Ordem” alterna entre “🔢 Decks 1–15” e “🗺️ Rota por região”: na rota, os cards são reordenados, cada deck mostra a etiqueta “Rota N · parada” e um painel lista as paradas com botões que rolam até o deck (limpando filtros que o esconderiam).',
      'Testes: unidade para a rota (7 paradas cobrindo os 15 decks sem repetir, posições e extremos), validação de huntQuality (ids/valores válidos, lixo e perfis antigos) e round-trip de transferência com huntQuality (88 testes) + QA novo (qa17) cobrindo botões P/G, selos, filtro Só Pristine, contadores, limpeza ao desmarcar, rota, ordenação, links, persistência e mobile.',
    ],
  },
  {
    version: '0.18.0',
    date: '23/12/2026',
    title: 'Nova aba Fauna e peixes: 61 animais de caça + 35 peixes, checklist e contador “Espécies estudadas” automático no 100%',
    items: [
      'Nova aba Fauna (no menu, entre Caças e Mapa; rota #/fauna, atalhos #/peixes, #/animais e #/wildlife): catálogo completo das listas do Progresso com os 61 animais de caça e as 35 espécies de peixe (96 no total), fichas com onde estudar, dicas de captura, arma recomendada (SM-69, W-22 ou Mediator), isca certa, valores P/G e desafios do Cal.',
      'Os 42 animais que já aparecem nas Caças (34 dos Target Decks + os 8 únicos Snapmatic) reaproveitam automaticamente a ficha do Bret: região, descrição, arma, valores, dicas, link “Ficha em Caças” (#/cacas?deck=N ou #/cacas?hunt=<id>) e “Ver no mapa” para os únicos. Os outros 19 animais de caça e os 35 peixes ganharam fichas novas com localização aproximada.',
      'Como estudar: animais entram no Progresso com os binóculos (zoom + segurar R1/RB) sem precisar matar; peixes contam ao mergulhar perto e segurar R1/RB (ou pescando). Guia recolhível explica Pristine, Veteran Hunted, Pro Angler e as 6 iscas (5 pequenas/médias de água doce, 7 pequenas/médias de água salgada, 9 médias de água salgada, 9 grandes de água salgada e 1 Candy Cane), com a lista de peixes de cada uma.',
      'Checklist individual salvo no perfil em faunaDone (96 ids estáveis fauna-animal-…/fauna-fish-…; viaja no backup JSON e no link de transferência). Barras de progresso 0/61 animais, 0/35 peixes, 0/96 no catálogo e 0/100 para o 100%. Filtros Tudo / Animais / Peixes / Só pendentes, categorias (Grandes, Pequenos, Aves, Jacarés, Iguanas, Cobras, Tartarugas, Anfíbio, Únicos), Só raros (17) / Só únicos (8), água doce (10) / salgada (25) e isca (Pequena 12 / Média 13 / Grande 9 / Candy Cane 1), com “Limpar filtros”.',
      'Contador “Espécies estudadas (binóculos)” do 100% agora é automático: soma as espécies do catálogo (faunaDone) com o campo “Outras espécies (fora das listas)” (faunaOther, 0–100, para aves/mamíferos/pets/aquáticos), limitado a 100; não aceita mais edição manual e ganhou o link “Ver fauna e peixes”. Perfis antigos (v0.17.0) migram o valor manual que já tinham para faunaOther sem perder o progresso.',
      'Mapa: novo chip “Fauna e peixes (30)” com pinos por habitat — terra (3 pontos, pata laranja), água doce (9, peixe azul) e mar (18, peixe verde) —, filtro “Só com pendentes”, balão e cartão de detalhes com as espécies de cada ponto, links #/mapa?fauna=1 (todos) e #/mapa?fauna=<ponto> (um ponto), #/fauna?spot=<ponto> (aba Fauna filtrada pelo ponto) e Copiar link. A busca do mapa e a busca global (novo filtro “Fauna”, 10 no total; índice 1.484) encontram pontos e espécies por nome PT/EN, isca e região. Legenda ganhou os 3 pinos de fauna (17 no total).',
      'Início: atalho “Fauna e peixes” na grade Explorar. Cobertura atualizada dos 3 pinos de fauna e do contador automático também nos testes (86 testes) e QA novo (qa16) cobrindo aba, 96 fichas, filtros, checklist, contador do 100%, migração, mapa de fauna, busca global e mobile.',
    ],
  },
  {
    version: '0.17.0',
    date: '23/12/2026',
    title: 'Caças 2.0: checklist dos 38 animais, contador automático no 100%, mini-mapas nas fichas e zonas aproximadas no mapa',
    items: [
      'Checklist individual dos 38 animais dos Target Decks: cada bicho ganhou caixa de seleção (marcar “Cariacu Macho”, “Javali Selvagem”, etc. fica salvo no perfil em huntedAnimals). Marcar todos os animais de um deck conclui o deck automaticamente; desmarcar um reabre o deck. Os decks 13–15 continuam ligados ao lendário correspondente (Pantera, Coiote e Raposa Branca).',
      'Novo indicador “Animais dos decks (checklist) 0/38” no topo da aba Caças, ao lado de Target Decks 0/15 e Animais lendários 0/11. O campo huntedAnimals viaja no backup JSON e no link de transferência; perfis da v0.16.0 migram os animais dos decks já concluídos e uma lista vazia é respeitada.',
      'Na aba 100%, o contador “Caçadas do Bret (Target Decks)” virou automático: acompanha os decks concluídos na aba Caças (não tem mais − / + / campo / Marcar tudo) e traz o link “Ver caças lendárias”.',
      'Miniaturas do mapa em todas as 26 fichas (15 decks + 11 lendários): recorte de 440×220 do mapa de Leonida com o pino da caça e o círculo tracejado da zona aproximada, clique para abrir #/mapa?hunt=<id>. No celular fica abaixo do texto; no desktop, à direita.',
      'Novos filtros na aba Caças: arma (SM-69, W-22 ou Mediator), “Só noturnos” e “Só raros/variantes”, combináveis com Todos / Target Decks / Lendários / Só pendentes, com botão “Limpar filtros” e contagem de decks/lendários que combinam. Links diretos ?deck=N e ?hunt=<id> limpam os filtros antes de destacar a ficha.',
      'Mapa: o modo Caças do Bret agora desenha círculos tracejados com a área aproximada de busca ao redor dos 23 pinos (raio de 88 px do atlas ≈ 235 m para Target Decks e 70 px ≈ 185 m para os lendários extras), com realce no pino selecionado e traço mais discreto nos já caçados. Texto de ajuda atualizado.',
      'Testes: unidade para os 38 ids de animais, vínculo deck ↔ lendário, validação/migração de huntedAnimals e contador automático (82 testes) e QA novo (qa15) cobrindo checklist, contador automático, miniaturas, filtros, zonas no mapa e mobile.',
    ],
  },
  {
    version: '0.16.0',
    date: '23/12/2026',
    title: 'Nova aba Caças lendárias: 15 Target Decks, animais Snapmatic, mapa e dicas para carcaça Pristine',
    items: [
      'Nova aba Caças (no menu, entre Randy e Mapa): 26 fichas completas — os 15 Target Decks de Bret Vogel (38 animais, todos contam para 100%) e os 11 animais lendários/notáveis Snapmatic (9 com dica do Bret, sendo 3 os decks 13–15, mais 2 secretos: Karkinos e Pantera de Gangue). Cada ficha mostra onde caçar, animais e variantes raras, arma recomendada, valores Pristine/Good, recompensa e dicas específicas.',
      'Guia da carcaça perfeita (Pristine): 5 passos (estudar, arma certa, Focus no ponto vermelho, tiro de longe, sem explosivos), tabela das 3 armas (SM-69, W-22 e Mediator) e dicas de entrega (Hunter Drop Off, foto para animais grandes, noite/chuva, roupa camuflada do Deck 4, Bret’s Rebel no Deck 15). Filtros Todos / Target Decks / Lendários / Só pendentes, progresso 0/15 e 0/11 e links diretos #/cacas?deck=N e #/cacas?hunt=<id>.',
      'Progresso salvo no perfil (huntsDone, viaja no backup JSON e no link de transferência; validado na importação; perfis antigos ganham lista vazia). Decks 13–15 e Pantera/Coiote/Raposa Branca são ligados: marcar um marca o outro. Dá para marcar direto na ficha, no balão do mapa ou no cartão de detalhes do mapa.',
      'Mapa: novo chip “Caças do Bret (23)” (15 Target Decks + 8 lendários extras) com pinos de pata (laranja = decks; verde = lendários), filtro “Só não caçadas”, balão e cartão de detalhes com dicas, “Ficha e dicas”, “Marcar caçado” e Copiar link. Links #/mapa?cacas=1 e #/mapa?hunt=<id>; a busca do mapa e a busca global (novo filtro de tipo “Caças”) encontram decks e lendários. Legenda ganhou os dois pinos.',
      'Início: atalho “Caças lendárias” na grade Explorar. Aba 100%: o contador “Caçadas do Bret (Target Decks)” agora aponta para a nova aba (“Ver caças lendárias”).',
      'Coordenadas das 23 zonas são aproximadas (região/ilha descrita pelos guias; o jogo marca a área roxa exata quando o deck está ativo). Fontes: PowerPyx, XboxPlay, GameChecklists, DamnModz, TechTudo, GTA6.house e GameRant.',
      'Testes: unidade para os 15 decks/38 animais/11 lendários/23 pontos, vínculo deck ↔ lendário, validação de huntsDone e busca (79 testes) e QA novo (qa14) cobrindo a aba, guia, filtros, links diretos, progresso, mapa de caças (pinos, balão, ações, deep links, busca), busca global e mobile.',
    ],
  },
  {
    version: '0.15.0',
    date: '22/12/2026',
    title: 'Aba Configurações com tudo do app e ajuste de tela (80% a 150%)',
    items: [
      'A aba Backup virou Configurações: agora reúne tudo o que é do aplicativo em um só lugar — Ajuste de tela, Conta e perfis, Backup do save, Configurar/recomeçar o save, Instalar app (PWA) e Sobre & fontes, com atalhos no topo para pular direto a cada seção. A rota antiga #/backup continua funcionando (links de transferência e #/backup?secao=perfis seguem válidos) e também aceita #/config, #/configuracoes e #/ajustes.',
      'Novo Ajuste de tela: barra deslizante + botões A− / A+ para aumentar ou diminuir o texto e os controles de todo o app de 80% a 150% (passo de 5%, padrão 100%, com “Voltar ao padrão”). O zoom vale para todas as abas e para o mapa.',
      'O ajuste fica salvo só neste aparelho/navegador (localStorage leonida-hq:escala:v1): celular e PC podem ter tamanhos diferentes. É aplicado já no <head> do index.html, antes do React e do CSS pintarem, para a tela não abrir no tamanho errado e “pular” depois; valor fora da faixa ou corrompido volta a 100%. Não entra no backup nem no link de transferência.',
      'Textos e atalhos atualizados para “Configurações” (menu, Início, Extras, assistente e avisos); a conta local continua sendo os perfis deste navegador (até 8).',
      'Testes: unidade para a normalização da escala (76 testes) e QA novo (qa13) cobrindo a aba Configurações, rotas e âncoras, slider A−/A+/barra, limites 80%/150%, persistência ao recarregar, valor inválido, aplicação no app todo e mobile (100%, 130% e 150% sem overflow).',
    ],
  },
  {
    version: '0.14.0',
    date: '22/12/2026',
    title: 'Missões em PT-BR, busca com filtros e recentes, links cruzados, abas sob demanda e instalação facilitada',
    items: [
      'Missões em português: os nomes originais em inglês agora aparecem com uma tradução livre em PT-BR entre parênteses — ex.: “Gone Fishing (Fui Pescar)”, “Bad Driver! (Find Felipe) (Motorista Ruim! — Encontrar Felipe)” — na aba Missões, na busca global, no Início, no Final e nos links. A busca também encontra pela tradução (“Fui Pescar” acha Gone Fishing).',
      'Busca global 2.0: filtros por tipo (Tudo, Lugares, Randy, Missões, Perdíveis, Roteiro, Cofres e Escolhas), “Buscas recentes” (últimas 6, salvas no navegador, com botão Limpar), indicação “abrir no mapa” nos lugares e escolhas indexadas também pelo nome PT da missão.',
      'Links mais claros entre missão ↔ perdível ↔ roteiro: missões e perdíveis ligados pelo mesmo id (Bad Driver!, Shayna, Get Shirley’s Rum, etc.) ganharam “Ver perdível”/“Ver missão”; Missões, Perdíveis e Roteiro têm atalhos para o capítulo relacionado (Roteiro, Missões, Perdíveis do Cap. N), e Perdíveis aceita link direto ?cap=N. O cartão do próximo passo no Início também aponta para missões e perdíveis do capítulo.',
      'Desempenho: todas as abas, o Mapa, a Busca e o assistente carregam sob demanda (chunks por rota) — o JS inicial caiu de ~570 KB (166 KB gzip) para ~395 KB (~118 KB gzip), e abrir uma aba só baixa o chunk dela.',
      'PWA: quando há nova versão, além do aviso, aparece um botão “⟳ Atualizar” no topo; o app procura atualização ao voltar para a aba e a cada 30 min. O Início ganhou um banner “Instale o Leonida HQ” (com botão nativo no Chrome/Edge e instrução de Compartilhar → Adicionar à Tela de Início no iPhone/iPad), dispensável.',
      'Testes: unidade para os nomes PT-BR e filtro por tipo na busca (75 testes) e QA novo (qa12) cobrindo missões em PT, links cruzados, busca 2.0, recentes, chunks por rota, instalação e mobile.',
    ],
  },
  {
    version: '0.13.0',
    date: '22/12/2026',
    title: 'Mapa 2.0: filtros combinados, só pendentes, tela cheia, câmera lembrada e busca por carro do Randy',
    items: [
      'Filtros do mapa agora combinam: escolha uma categoria e um serviço ao mesmo tempo (ex.: Serviços públicos + Polícia). Se a combinação não tiver lugares, aparece um aviso com “Limpar filtros”. O serviço ligado não desliga mais a categoria.',
      'Novo filtro “Só não encontrados”: esconde os lugares já marcados como encontrados e os carros do Randy já entregues (no modo Randy vira “Só não entregues”), com a contagem do que falta.',
      'O mapa lembra filtros, zoom e posição durante a sessão: ao trocar de aba e voltar (ou recarregar a página), reabre do jeito que você deixou. O modo “Carros do Randy” não é lembrado ao voltar pelo Mapa comum.',
      'Botão de tela cheia (⛶): o mapa ocupa a tela toda no celular ou no computador, com saída por Esc/botão; “Detalhes ↓” no balão sai da tela cheia e rola até o cartão do lugar. Ajuda do mapa virou um bloco recolhível (fechado no celular) e os atalhos do guia foram para baixo do mapa para ele aparecer mais cedo.',
      'Busca do mapa com teclado (↑/↓ para escolher, Enter abre, Esc fecha as sugestões), mensagem de vazio mais clara e carros do Randy incluídos nos resultados (ex.: “Thrax” leva ao carro e abre o balão).',
      'Roteiro: “Ir para o próximo pendente” agora destaca e rola até o passo certinho, e o próximo passo do capítulo ganhou o botão “Ir para este passo ↓”. Missões: novo atalho “Ir para a próxima pendente ↓” na ordem do jogo (capítulo → número), pulando as já feitas/perdidas.',
      'Testes: unidade para o ícone do filtro de pendentes e QA novo (qa11) cobrindo combinação de filtros, aviso de vazio, só não encontrados, busca por carro do Randy, memória de câmera/filtros, tela cheia (desktop e celular) e atalhos de Roteiro/Missões.',
    ],
  },
  {
    version: '0.12.0',
    date: '22/12/2026',
    title: 'Ícones nos filtros do mapa e mais zoom (até 250%)',
    items: [
      'Filtros do mapa com ícones: os chips de categoria usam os mesmos símbolos coloridos dos pinos e da legenda; os filtros de serviço ganharam ícones próprios (chave = oficinas, mira = armas, cartão = bancos, P = garagens, cabide = roupas/barbearia, escudo = polícia, cruz = hospitais, etiqueta = receptadores). “Todos” ganhou uma grade e “Carros do Randy” o carro dourado.',
      'As sugestões da busca do mapa também mostram o ícone colorido da categoria de cada lugar.',
      'Mais zoom: o máximo subiu de 120% para 250% do master (overzoom sobre a imagem 5374×7498) e os botões +/− agora ampliam em passos de 1,8×; ao escolher um lugar pela busca/atalho o foco já entra mais perto (30% em vez de 21%).',
    ],
  },
  {
    version: '0.11.0',
    date: '22/12/2026',
    title: 'Pinos do mapa com ícone da categoria e balão de informações ao clicar',
    items: [
      'Mapa: os pinos agora mostram o ícone da categoria (cama = hotéis, carrinho = lojas/serviços, ônibus = transporte, estrela = pontos turísticos, mala = comércios, prédio = serviços públicos, casa = safehouses, restaurante = comida, bandeira = lazer, prédio residencial = residências) quando você aproxima o zoom ou filtra categoria/serviço; no mapa inteiro ficam pontos coloridos compactos. O losango do Randy ganha ícone de carro.',
      'Clicar/tocar em um pino abre um balão ancorado nele com nome, categoria/serviço, região e status (encontrado); nos carros do Randy mostra o tipo e o pagamento. O balão traz ações rápidas (Marcar encontrado/Entregue, Ver dicas, Detalhes), acompanha pan/zoom e vira para baixo perto do topo.',
      'Legenda do mapa refeita com os mesmos ícones das categorias (inclusive o carro do Randy) e texto de ajuda explicando quando os ícones aparecem.',
      'Testes: unidade para todos os ícones/legenda e QA cobrindo ícones com filtro e zoom, balão de lugar e do Randy (posição, ações, fechar, pan/zoom, mobile).',
    ],
  },
  {
    version: '0.10.0',
    date: '22/12/2026',
    title: 'Mapa recalibrado pelo site de origem, escolhas na busca e compartilhar link',
    items: [
      'Mapa: coordenadas dos 981 lugares e dos 22 carros do Randy recalibradas com os tiles georreferenciados do gta6-game.org registrados no pôster — os pinos agora caem no lugar certo (antes centenas ficavam no mar, como Zorrusso, Fúria, Dubsta e Thrax).',
      'Nova calibração afim direta (metros do jogo → pixels do master 5374×7498): u = 0,375136·x − 0,0000033·y + 4042,61 e v = −0,0000507·x − 0,375311·y + 4049,46, com erro mediano de ~2 px no master (54 marcos costeiros).',
      'A busca global agora inclui as 7 decisões do verificador de escolhas/finais — o resultado abre a aba Final já destacando a decisão (#/final?escolha=hey-arnold).',
      'Backup: botão “Compartilhar link” (Web Share API) aparece nos navegadores compatíveis e envia o link de transferência direto pelo compartilhamento do aparelho.',
    ],
  },
  {
    version: '0.9.0',
    date: '22/12/2026',
    title: 'Verificador de escolhas e finais no checklist do Perfil Criminal',
    items: [
      'Aba Final ganhou o “Verificador de escolhas”: 6 decisões que pesam no Perfil Criminal (Hey Arnold!, Bad Driver!, Close Surveillance, Delivery Method, Power Play e VCIA Takedown) + 1 escolha de história (estátua do Halifax), cada uma com opção limpa ou dura e botão Limpar.',
      'Cada decisão mostra o efeito no Perfil/arco e leva direto para a missão (“Ver missão”). O veredito cruza as escolhas com o requisito Professional/Hardened: “Perfil limpo ✓”, “Parcial”, “Atenção: escolhas duras” ou “Sem escolhas registradas”, com contagem de limpas, duras e não registradas.',
      'As escolhas ficam salvas no perfil ativo (`choices`), viajam no backup JSON e no link de transferência, e perfis antigos são saneados (só ids e lados conhecidos).',
    ],
  },
  {
    version: '0.8.0',
    date: '22/12/2026',
    title: 'Perfis múltiplos no mesmo navegador: trocar, criar, renomear, duplicar e excluir',
    items: [
      'Backup → “Perfis neste navegador”: guarde até 8 perfis independentes no mesmo aparelho — cada um com roteiro, garagem, checklist de 100%, missões/perdíveis, mapa e novidades vistas próprios.',
      'Troca de perfil em um clique; o perfil ativo aparece no Início (“👤 nome · trocar”) e é o que vale nas abas, no backup JSON e no link de transferência. “＋ Novo perfil” começa zerado e abre o assistente “Configurar meu save”.',
      'Renomear (com nomes únicos), duplicar (cópia completa, já ativa — ótimo para testar finais alternativos) e excluir com confirmação (nunca o último; se excluir o ativo, outro assume).',
      'Link de transferência: novo botão “Importar como novo perfil” mantém os perfis atuais; “Importar este backup” continua substituindo o perfil ativo.',
      'Compatibilidade: o save único das versões antigas vira automaticamente o perfil “Meu save” e `leonida-hq:perfil:v1` segue como espelho do perfil ativo.',
    ],
  },
  {
    version: '0.7.0',
    date: '22/12/2026',
    title: 'Busca global (Ctrl+K), links diretos com destaque e transferência de save por link',
    items: [
      'Nova busca global no topo e botão “🔎 Buscar no guia” no Início: procure lugares do mapa, carros do Randy, missões, perdíveis, passos do roteiro e cofres/senhas — com sugestões, setas ↑/↓, Enter e Esc (atalhos “/” e Ctrl/Cmd+K).',
      'Todo resultado abre a aba certa já destacando o item: lugares no mapa, carro do Randy na aba Randy, missão no capítulo certo, perdível, passo do roteiro e código de cofre rolado até a linha.',
      'Backup: novo botão “Copiar link de transferência” compacta o save (gzip + base64url) no trecho depois de # da URL — nada é enviado a servidor. Ao abrir em outro aparelho, o app mostra o resumo e só importa depois de confirmar; na 1ª visita o link não é coberto pelo assistente.',
    ],
  },
  {
    version: '0.6.1',
    date: '22/12/2026',
    title: 'Mapa na resolução nativa do master (5374×7498) e zoom mais nítido',
    items: [
      'A imagem de base do mapa foi regenerada do master limpo em 5374×7498 (antes 4000×5581): 34% mais resolução linear, com rótulos, estradas e contornos mais nítidos no zoom máximo.',
      'Coordenadas dos 981 lugares e dos 22 carros do Randy recalculadas para a nova resolução (mesmo alinhamento do pôster).',
      'Zoom máximo ajustado para 120% da imagem (mantém o mapa nítido em vez de esticar a imagem) e o zoom de foco ao escolher um lugar mantém o mesmo enquadramento.',
      'Arquivo único de ~2,6 MB continua funcionando offline; a pirâmide de tiles/Leaflet do projeto irmão não foi incorporada (pesaria ~7,1 MB no precache).',
    ],
  },
  {
    version: '0.6.0',
    date: '22/12/2026',
    title: 'Missões e perdíveis de todos os capítulos, checklist de 100% e mapa com filtros',
    items: [
      'Aba Missões agora cobre os Capítulos 1 a 5 (principais, extras, opcionais e strands), com filtro por capítulo, busca e dicas “Como fazer” em todas.',
      'Aba Perdíveis unificada: prazos dos Capítulos 1, 3 e 4 com filtro por capítulo e avisos para os capítulos sem perdíveis (2 e 5).',
      'Nova aba 100%: checklist interativo com contadores (WAiNK 200, 100 espécies, 18 meditações, 30 legíveis, 8 garagens, 15 caçadas, 8 strands e 8 cofres) e itens de pós-jogo, tudo salvo no perfil; mostra também o progresso dos carros do Randy e das missões principais.',
      'Mapa: filtros de serviços (oficinas/Pay ’n’ Spray, armas, bancos/BuckMe, garagens, roupas e barbearia, polícia, hospitais e receptadores), link direto para um lugar (#/mapa?place=…) e botão “Copiar link” nos detalhes.',
      'Cartão “Novidades” no Início com o histórico de versões.',
    ],
  },
  {
    version: '0.5.0',
    date: '22/12/2026',
    title: 'Fotos dos 22 carros do Randy e mapa limpo em alta resolução',
    items: [
      'Os 13 carros do Randy que estavam sem foto ganharam imagens locais (GTABase e gta.guide) — agora os 22 têm foto.',
      'O mapa passou a usar o master limpo do pôster “The Great State of Leonida” (4000×5581): sem moldura, grade, legenda, selo, título ou bússola, e mais nítido.',
      'Coordenadas dos 981 lugares e dos 22 carros do Randy recalibradas para o novo recorte do mapa.',
    ],
  },
  {
    version: '0.4.0',
    date: '22/12/2026',
    title: 'Carros do Randy com localização, pinos no mapa e dicas de roubo',
    items: [
      'Nova aba Randy: 22 veículos (Zorrusso, 18 da Wish List e as chamadas Coquette D10, Mamba GT e Thrax) com onde encontrar, pagamento, dicas de roubo e progresso “entregue”.',
      'Mapa: losangos dourados para os carros do Randy, filtro “Carros do Randy”, links diretos (#/mapa?pin=randy-thrax) e detalhes com acesso às dicas.',
      'Correção: tocar/clicar em marcadores do mapa agora seleciona o ponto (o toque é resolvido no pointerup).',
    ],
  },
  {
    version: '0.3.0',
    date: '22/12/2026',
    title: 'Save zerado com assistente de configuração, dicas nas missões e pôster em alta resolução',
    items: [
      'O app começa zerado para todo mundo — nenhum dado de outra pessoa aparece. O assistente “Configurar meu save” abre na primeira visita (novo jogo, já estou jogando ou importar backup).',
      '“Configurar meu save” também pode ser reaberto em Início e Backup; “Recomeçar do zero” apaga o save e reabre o assistente.',
      'Dicas “Como fazer” em todas as missões do Capítulo 4.',
      'Mapa sobre o pôster “The Great State of Leonida” em alta resolução (o mapa estático anterior foi substituído).',
    ],
  },
  {
    version: '0.2.0',
    date: '22/12/2026',
    title: 'Roteiro completo dos Capítulos 1 a 5, catálogo de carros, mapa e extras',
    items: [
      'Roteiro com 147 passos em 5 capítulos (Cap. 1–5), com fases, prazos, códigos e saves.',
      'Garagem com botão “Adicionar carro”: catálogo de 132 veículos com foto e porta-malas (Storage do GTABase), remoção de carros e calculadora de transporte.',
      'Mapa interativo de Leonida com 981 lugares (dados CC BY 4.0 do gtadb.org via gta6-game.org), busca, categorias e marcação de encontrados.',
      'Aba Extras: cofres e senhas com copiar, perdíveis por capítulo, regras de ouro, desbloqueios e fatos de 100%.',
    ],
  },
  {
    version: '0.1.0',
    date: '22/12/2026',
    title: 'Leonida HQ — painel do Capítulo 4 no ar',
    items: [
      'Roteiro do Capítulo 4 (43 passos), missões, perdíveis, garagem com 16 carros, loot, dinheiro/BuckMe, final, saves e backup JSON.',
      'Publicado no GitHub Pages como PWA instalável e offline.',
    ],
  },
]

export const CURRENT_RELEASE = CHANGELOG[0]
