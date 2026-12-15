# Roteiro de testes — faça no seu computador e no seu celular

Marque cada item. Se algo falhar, anote **o que você fez** e **o que aconteceu**.

## Antes de começar
- [ ] `npm install` e `npm run dev` rodam sem erro; a página abre.
- [ ] No celular (mesma rede Wi‑Fi), o endereço "Network" do terminal abre o jogo.
- [ ] Celular em pé: aparece "Gire o celular". Em paisagem: o jogo aparece inteiro, sem cortes.

## A fase
- [ ] Tela inicial: o título aparece com acentos certos ("História").
- [ ] Ao tocar: cartão "Capítulo 1 · O Primeiro Capítulo", depois a rua.
- [ ] Andar: setas/WASD (computador) ou arrastar o dedo à esquerda (celular). O menino vira e anda sem tremer.
- [ ] Ele não sai da calçada/rua e para nos postes, caixas de correio, bicicleta e na menina.
- [ ] A câmera acompanha; o cenário ao fundo se mexe mais devagar que a rua.
- [ ] Seta dourada sobre algo ao chegar perto; no celular aparece o botão "A".
- [ ] Interagir (Espaço/Enter/E ou botão "A") com as casas, a caixa de correio, a bicicleta, a pipa e a amarelinha.
- [ ] A bola rola e quica ao ser chutada.
- [ ] Ao chegar perto da Janaína, a apresentação começa sozinha: falas com retrato, a ficha dela, a ficha do Jeferson e 2 escolhas.
- [ ] As fichas mostram só o nome e a idade (12 anos).
- [ ] Antes de conhecê-la, o presente só dá uma dica; depois aparece "Abrir presente" (rótulo sobre ele e botão no celular).
- [ ] A janela do presente: o embrulho se abre com brilho, a pulseira surge, o nome e a descrição aparecem; arrastar (ou setas) gira a pulseira; "Fechar" volta ao jogo.
- [ ] Depois de fechar, dá para continuar jogando; a fase só termina ao voltar a falar com a Janaína (cena final).
- [ ] Final: a frase "E foi assim que uma linda história começou..." aparece completa; um toque volta ao início.
- [ ] Jogar de novo (voltar ao início e começar) funciona igual, sem nada duplicado.

## Conforto e leitura
- [ ] O texto da caixa de diálogo é fácil de ler no celular (o "a" da fonte tem desenho arredondado).
- [ ] Os botões e o joystick não cobrem nada importante e não atrapalham o polegar.
- [ ] O jogo não fica lento nem esquenta o aparelho.

## Antes de dar de presente
- [ ] Trocar todas as falas provisórias (`src/data/dialogues.js`, procure `provisorio: true`) e depois mudar para `false`.
- [ ] Nomes reais (`src/data/characters.js`) e aparência dos dois (cabelo, pele, roupas).
- [ ] Objeto especial real (hoje é uma caixinha de presente) e a lembrança que ele guarda.
- [ ] Posições iniciais e enfeites do cenário (`src/data/chapter1Map.js`).
- [ ] `npm test` passa e `npm run build` gera a pasta `dist/`.
- [ ] Publicar a pasta `dist/` (Netlify: arrastar e soltar; ou GitHub Pages) e testar o **link final** no celular.
