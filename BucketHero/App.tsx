import React, { useState } from 'react';
import HomeScreen from './src/components/HomeScreen';
import GameScreen from './src/components/GameScreen';

type Screen = 'home' | 'game';

const App = () => {
  const [screen, setScreen] = useState<Screen>('home');

  if (screen === 'game') {
    return <GameScreen onHome={() => setScreen('home')} />;
  }
  return <HomeScreen onPlay={() => setScreen('game')} />;
};

export default App;
