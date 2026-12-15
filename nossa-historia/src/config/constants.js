// Resolução interna do jogo (proporção 16:9). O Phaser amplia para a tela real.
export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;

export const FONT_FAMILY = '"Pixelify Sans", monospace';

// Nomes das cenas, para evitar "strings soltas" espalhadas pelo código.
export const SCENES = {
  BOOT: 'BootScene',
  PRELOAD: 'PreloadScene',
  TITLE: 'TitleScene',
  PREVIEW: 'CharacterPreviewScene',
  CHAPTER1: 'Chapter1Scene',
  CHAPTER2: 'Chapter2Scene',
  CHAPTER2_END: 'Chapter2EndScene',
  END: 'EndScene',
  UI: 'UIScene',
  CHAPTER3_BOY_ROOM: 'Chapter3BoyRoomScene',
  CHAPTER3_GIRL_ROOM: 'Chapter3GirlRoomScene',
  CHAPTER3_PARTY: 'Chapter3PartyScene',
  CHAPTER3_DANCE: 'Chapter3DanceScene',
  CHAPTER3_END: 'Chapter3EndScene',
  CHAPTER4_BOY_WARDROBE: 'Chapter4BoyWardrobeScene',
  CHAPTER4_GIRL_WARDROBE: 'Chapter4GirlWardrobeScene',
  CHAPTER4_CHURCH: 'Chapter4ChurchScene',
  CHAPTER4_END: 'Chapter4EndScene',
  CHAPTER4_BOY_FITTING: 'Chapter4BoyFittingScene',
  CHAPTER4_GIRL_FITTING: 'Chapter4GirlFittingScene',
};
