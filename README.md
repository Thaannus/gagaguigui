# gagaguigui

Site dos jogos da turma **gagaguigui** — https://gagaguigui.com.br

Jogos em HTML5/Canvas (vanilla JS), com algumas páginas PHP para as salas
multiplayer. Sem build: os arquivos são servidos como estão.

## Deploy automático (Hostinger)
Publicado na Hostinger por **deploy automático do GitHub**: todo push na
branch `main` atualiza o site sozinho.

A pasta `salas/` (salas multiplayer que o servidor grava em tempo real) fica
**fora** do repositório de propósito — o deploy não a toca, então as salas
ativas são preservadas.

## Páginas principais
- `index.html` — portal e lista de jogos
- `criar.html` — criador de personagem
- `mundo.html` — menu do Mundo
- `gagaguigui-world.html` — **Gagaguigui World** (mundo das 70 estrelas). Já está
  no repositório, mas ainda **não linkado** no index — pronto pra publicar quando quiser.
- Jogos: `cacau.html`, `batalha.html`, `boliche.html`, `pingpong.html`, `sapinho.html`, `pug.html`, `cidade.html`
- Engine (JS): `engine.js`, `desenho.js`, `casa.js`, `cozinha.js`, `quarto.js`, `quintal.js`, `pracinha.js`, `escola.js`
- Salas (PHP): `default.php`, `sala.php`

## Pasta particular
- `joao/` — jogos do João, para adulto. Fora do menu, do sitemap e dos buscadores (noindex) de propósito: não linkar no index.
- `joao/piano/` — aprender piano com o celular ouvindo (`ouvido.js` reconhece as notas, `musica.js` lê cifra e MIDI, `app.js` é a tela).
  As cifras e MIDIs que ele cola ficam só no aparelho; não colocar músicas protegidas no repositório.
