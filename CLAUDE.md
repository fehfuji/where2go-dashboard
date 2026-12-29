# where2go-dashboard

- `index.html`: dashboard de vendas da Where2Go.
- `edicao-video/`: fluxo de edição de vídeo com IA (Reels/TikTok). Antes de editar qualquer vídeo, leia `edicao-video/CLAUDE.md` (inclui a Central Where2Go, o painel de social media da equipe no claude.ai) e `edicao-video/estilo.md`.
- `planner-2027/`: caderno interativo de sonhos para 2027 (estilo "vision book"), publicado como artifact no claude.ai. Tudo acontece dentro do livro, cada sonho é uma página dupla. `core.js` dados, salvamento e migração, `livro.js` páginas (capa, visão + dia, sonho + passos, ano, revisão, nome/cópia), `flow.js` escolher imagens e virar sonhos com o Claude, galeria e ditado, `app.js` desenho, virada de página, cliques e exemplo, `fotos.js` lista as fotos de `fotos/` (Unsplash), `tecido/` texturas. Não colocar dados pessoais no código: a página é distribuída. As telas antigas (rotina, agenda, finanças, personagem, voz) saíram a pedido e estão no histórico do git.
