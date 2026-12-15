# Nossa História

Jogo 2D em pixel art, feito como presente de Natal. Phaser 3 + Vite, em português.

## Rodar

```bash
npm install
npm run dev        # desenvolvimento (mostra erros das falas no console)
npm test           # testes automáticos da lógica e dos dados
npm run build      # gera a pasta dist/ para publicar
```

Para testar no celular, conecte-o na mesma rede Wi‑Fi e abra o endereço "Network" que aparece no terminal.
Roteiro completo de testes: `TESTES.md`.

## Controles

- Computador: setas ou WASD para andar; Espaço, Enter ou E para interagir e avançar as falas.
- Celular: arraste o dedo no lado esquerdo da tela (o joystick aparece onde você toca); botão "A" do lado direito; toque para avançar as falas.

## A fase

Cartão de abertura → rua (andar, olhar as coisas, chutar a bola) → ao chegar perto da Janaína começa a
cena de apresentação (falas com retrato e as fichas dela e do Jeferson, com nome e idade) → ela aponta o presente → "Abrir presente"
(janela da Pulseira de Pedrinhas) → o jogo continua → voltar a falar com a Janaína (cena final) → a tela escurece
e aparece a frase final → toque para voltar ao início. Em `npm run dev`, a tela inicial tem os atalhos
"galeria" (personagens) e "final" (tela de encerramento).

## Onde mudar o quê

| Quero mudar… | Arquivo |
| --- | --- |
| falas e respostas | `src/data/dialogues.js` |
| a idade mostrada na ficha | `src/data/profiles.js` |
| o presente (nome, descrição, pedrinhas) | `src/data/gift.js` |
| nomes e aparência dos personagens | `src/data/characters.js` |
| posição de casas, árvores, objetos, interações | `src/data/chapter1Map.js` |
| cores do jogo | `src/config/palette.js` |
| velocidade do menino | `src/entities/Player.js` |

Nas falas, `provisorio: true` mostra o aviso "provisório" na caixa; troque para `false` quando forem as reais.
Para ver as caixas de colisão, abra o jogo com `#debug` no endereço.

## Publicar

```bash
npm run build
```

Envie a pasta `dist/` para o Netlify (arrastar e soltar) ou o GitHub Pages e compartilhe o link.

### Jogo em um arquivo só

```bash
npm run build:arquivo-unico
```

Gera `dist-single/nossa-historia.html`: um único arquivo, com tudo dentro, que funciona offline e pode ser
aberto direto no navegador (ou enviado por WhatsApp/e-mail/Drive). Também gera `nossa-historia-online.html`,
menor, que busca a fonte na internet.

## Estrutura

- `src/config/` — tamanho da tela, paleta de cores e constantes
- `src/scenes/` — Boot, Preload, Title, Chapter1, End, UI (interface sobreposta) e a galeria de personagens
- `src/entities/` — Character (base), Player e Npc
- `src/systems/` — controles, interações, conversas, escolhas salvas e transições
- `src/ui/` — joystick virtual, botão de ação, caixa de diálogo com retrato, ficha do personagem e janela do presente
- `src/art/` — pixel art feita em código: personagens, retratos, cenário e a pulseira
- `src/data/` — falas, personagens e mapa da rua
- `tests/` — testes automáticos · `tools/teste-automatico/` — teste opcional que joga a fase num navegador de teste
