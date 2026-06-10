import SoundPlayer from 'react-native-sound-player';

const play = (file: string) => {
  try {
    SoundPlayer.playSoundFile(file, 'wav');
  } catch (_) {}
};

export const playCatch    = () => play('fruit_catch');
export const playObstacle = () => play('obstacle');
export const playPowerUp  = () => play('powerup');
export const playLevelUp  = () => play('levelup');
