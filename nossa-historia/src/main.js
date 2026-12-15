import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/600.css';
import './styles/main.css';

import Phaser from 'phaser';
import { buildConfig } from './config/gameConfig.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import TitleScene from './scenes/TitleScene.js';
import CharacterPreviewScene from './scenes/CharacterPreviewScene.js';
import Chapter1Scene from './scenes/Chapter1Scene.js';
import Chapter2Scene from './scenes/Chapter2Scene.js';
import Chapter2EndScene from './scenes/Chapter2EndScene.js';
import Chapter3BoyRoomScene from './scenes/Chapter3BoyRoomScene.js';
import Chapter3GirlRoomScene from './scenes/Chapter3GirlRoomScene.js';
import Chapter3PartyScene from './scenes/Chapter3PartyScene.js';
import Chapter3DanceScene from './scenes/Chapter3DanceScene.js';
import Chapter3EndScene from './scenes/Chapter3EndScene.js';
import EndScene from './scenes/EndScene.js';
import UIScene from './scenes/UIScene.js';
import Chapter4BoyWardrobeScene from './scenes/Chapter4BoyWardrobeScene.js';
import Chapter4GirlWardrobeScene from './scenes/Chapter4GirlWardrobeScene.js';
import Chapter4ChurchScene from './scenes/Chapter4ChurchScene.js';
import Chapter4EndScene from './scenes/Chapter4EndScene.js';
import Chapter4BoyFittingScene from './scenes/Chapter4BoyFittingScene.js';
import Chapter4GirlFittingScene from './scenes/Chapter4GirlFittingScene.js';

const game = new Phaser.Game(buildConfig([BootScene, PreloadScene, TitleScene, CharacterPreviewScene, Chapter1Scene, Chapter2Scene, Chapter2EndScene, Chapter3BoyRoomScene, Chapter3GirlRoomScene, Chapter3PartyScene, Chapter3DanceScene, Chapter3EndScene, Chapter4BoyWardrobeScene, Chapter4BoyFittingScene, Chapter4GirlWardrobeScene, Chapter4GirlFittingScene, Chapter4ChurchScene, Chapter4EndScene, EndScene, UIScene]));

// Ferramenta de teste: com #teste no endereço, o jogo fica acessível no console (window.__game)
if (window.location.hash.includes('teste')) window.__game = game;

// Reajusta o tamanho depois de girar o celular
window.addEventListener('orientationchange', () => {
  setTimeout(() => game.scale.refresh(), 300);
});
