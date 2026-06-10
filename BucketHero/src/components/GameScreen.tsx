import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, Dimensions, PanResponder,
  Animated, TouchableOpacity, Modal, StatusBar, Vibration,
} from 'react-native';
import {
  FRUITS, FruitKey, TargetMap, PowerUpType,
  getTargetsForLevel, getPhase, getTimer, getFallSpeed,
  getSpawnInterval, PHASE_LABELS,
  POWER_UPS, POWERUP_SPAWN_CHANCE,
  OBSTACLES, OBSTACLE_SPAWN_CHANCE,
  BUCKET_WIDTH, BUCKET_HEIGHT, FRUIT_SIZE,
} from '../utils/gameConfig';
import { playCatch, playObstacle, playPowerUp, playLevelUp } from '../utils/sounds';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const GAME_AREA_TOP = 140;
const CAUGHT_FRUIT_SIZE = 20;
const FRUITS_PER_ROW = 3;
const SLOT_W = (BUCKET_WIDTH - 6) / FRUITS_PER_ROW;
const BUCKET_BOTTOM = 20;
const BUCKET_Y = SCREEN_H - GAME_AREA_TOP - BUCKET_BOTTOM - BUCKET_HEIGHT - 10;

type ItemType = 'fruit' | 'powerup' | 'obstacle';

interface FallingItem {
  id: number;
  itemType: ItemType;
  key: string;
  emoji: string;
  x: number;
  y: Animated.Value;
  animation: Animated.CompositeAnimation;
}

interface BucketFruit {
  id: number;
  emoji: string;
  slotIndex: number;
  dropAnim: Animated.Value;
}

interface Props { onHome: () => void; }

let idCounter = 0;

const GameScreen: React.FC<Props> = ({ onHome }) => {
  const [level, setLevel]           = useState(1);
  const [gameKey, setGameKey]       = useState(0);
  const [targets, setTargets]       = useState<TargetMap>(getTargetsForLevel(1));
  const [collected, setCollected]   = useState<TargetMap>({ strawberry: 0, apple: 0, banana: 0, mango: 0 });
  const [score, setScore]           = useState(0);
  const [items, setItems]           = useState<FallingItem[]>([]);
  const [bucketX, setBucketX]       = useState(SCREEN_W / 2 - BUCKET_WIDTH / 2);
  const [bucketFruits, setBucketFruits] = useState<BucketFruit[]>([]);
  const [showWinner, setShowWinner] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [levelUpMsg, setLevelUpMsg] = useState('');
  const [timeLeft, setTimeLeft]     = useState<number | null>(null);
  const [activePowerUp, setActivePowerUp] = useState<PowerUpType | null>(null);
  const [powerUpLabel, setPowerUpLabel]   = useState('');
  const [hitMsg, setHitMsg]         = useState('');
  const [penaltyCount, setPenaltyCount]   = useState(0);
  const [catchToast, setCatchToast] = useState('');

  const bucketXRef      = useRef(bucketX);
  const collectedRef    = useRef(collected);
  const targetsRef      = useRef(targets);
  const itemsRef        = useRef(items);
  const gameActiveRef   = useRef(true);
  const spawnTimerRef   = useRef<NodeJS.Timeout>();
  const collisionRef    = useRef<NodeJS.Timeout>();
  const itemYRefs       = useRef<Record<number, number>>({});
  const bucketCountRef  = useRef(0);
  const timeLeftRef     = useRef<number | null>(null);
  const scoreRef        = useRef(0);
  const activePURef     = useRef<PowerUpType | null>(null);
  const toastAnim        = useRef(new Animated.Value(0)).current;
  const toastTimerRef    = useRef<NodeJS.Timeout>();

  useEffect(() => { bucketXRef.current = bucketX; }, [bucketX]);
  useEffect(() => { collectedRef.current = collected; }, [collected]);
  useEffect(() => { targetsRef.current = targets; }, [targets]);
  useEffect(() => { itemsRef.current = items; }, [items]);

  const phase = getPhase(level);
  const hasTimer    = phase !== 'basic';
  const hasPowerUps = ['powerup', 'obstacle', 'endless'].includes(phase);
  const hasObstacles = ['obstacle', 'endless'].includes(phase);

  const checkWin = useCallback((col: TargetMap, tgt: TargetMap) =>
    (Object.keys(tgt) as FruitKey[]).every(k => col[k] >= tgt[k]), []);

  const showToast = useCallback((msg: string, good: boolean) => {
    clearTimeout(toastTimerRef.current);
    setCatchToast(msg);
    toastAnim.setValue(0);
    Animated.sequence([
      Animated.timing(toastAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.delay(600),
      Animated.timing(toastAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();
    Vibration.vibrate(good ? 40 : [0, 80, 40, 80]);
  }, [toastAnim]);

  const activatePowerUp = useCallback((type: PowerUpType) => {
    const pu = POWER_UPS.find(p => p.type === type)!;
    clearTimeout(powerUpTimerRef.current);
    activePURef.current = type;
    setActivePowerUp(type);
    setPowerUpLabel(`${pu.emoji} ${pu.label}!`);
    setTimeout(() => setPowerUpLabel(''), 1500);
    powerUpTimerRef.current = setTimeout(() => {
      activePURef.current = null;
      setActivePowerUp(null);
    }, pu.duration);
  }, []);

  const spawnItem = useCallback((lvl: number) => {
    if (!gameActiveRef.current) return;

    let itemType: ItemType = 'fruit';
    let key = '';
    let emoji = '';

    const roll = Math.random();
    if (hasPowerUps && roll < POWERUP_SPAWN_CHANCE) {
      itemType = 'powerup';
      const pu = POWER_UPS[Math.floor(Math.random() * POWER_UPS.length)];
      key = pu.type; emoji = pu.emoji;
    } else if (hasObstacles && roll < POWERUP_SPAWN_CHANCE + OBSTACLE_SPAWN_CHANCE) {
      itemType = 'obstacle';
      const ob = OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)];
      key = ob.type; emoji = ob.emoji;
    } else {
      const fruit = FRUITS[Math.floor(Math.random() * FRUITS.length)];
      key = fruit.key; emoji = fruit.emoji;
    }

    const x = Math.random() * (SCREEN_W - FRUIT_SIZE - 16);
    const yAnim = new Animated.Value(0);
    const id = idCounter++;
    itemYRefs.current[id] = 0;

    let fallSpeed = getFallSpeed(lvl);
    if (activePURef.current === 'slow') fallSpeed *= 0.45;

    const duration = ((SCREEN_H - GAME_AREA_TOP) / fallSpeed) * 16;

    const animation = Animated.timing(yAnim, {
      toValue: SCREEN_H,
      duration,
      useNativeDriver: false,
    });

    yAnim.addListener(({ value }) => { itemYRefs.current[id] = value; });

    animation.start(({ finished }) => {
      if (finished) {
        yAnim.removeAllListeners();
        delete itemYRefs.current[id];
        setItems(prev => prev.filter(i => i.id !== id));
      }
    });

    setItems(prev => [...prev, { id, itemType, key, emoji, x, y: yAnim, animation }]);
  }, [hasPowerUps, hasObstacles]);

  // Collision
  useEffect(() => {
    const check = () => {
      if (!gameActiveRef.current) return;
      const bx = bucketXRef.current;
      const caught: number[] = [];

      itemsRef.current.forEach(item => {
        const iy = itemYRefs.current[item.id] ?? -999;
        const inY = iy + FRUIT_SIZE >= BUCKET_Y && iy <= BUCKET_Y + BUCKET_HEIGHT;
        const inX = item.x + FRUIT_SIZE + 16 >= bx && item.x <= bx + BUCKET_WIDTH;
        if (inY && inX) caught.push(item.id);
      });

      if (caught.length > 0) {
        // Snapshot caught items BEFORE clearing from ref
        const caughtItems = caught.map(id =>
          itemsRef.current.find(i => i.id === id)
        ).filter(Boolean) as FallingItem[];

        caught.forEach(id => {
          const it = itemsRef.current.find(i => i.id === id);
          if (it) { it.animation.stop(); it.y.removeAllListeners(); delete itemYRefs.current[id]; }
        });

        setItems(prev => {
          const remaining = prev.filter(i => !caught.includes(i.id));
          itemsRef.current = remaining;
          return remaining;
        });

        caughtItems.forEach(it => {

          if (it.itemType === 'powerup') {
            activatePowerUp(it.key as PowerUpType);
            const pu = POWER_UPS.find(p => p.type === it.key)!;
            showToast(`${pu.emoji} ${pu.label}!`, true);
            playPowerUp();
            return;
          }

          if (it.itemType === 'obstacle') {
            setPenaltyCount(p => p + 1);
            setHitMsg(it.key === 'bomb' ? '💥 Bomb!' : '🤢 Rotten!');
            setTimeout(() => setHitMsg(''), 1000);
            showToast(it.key === 'bomb' ? '💥 -5 pts' : '🤢 -5 pts', false);
            playObstacle();
            scoreRef.current = Math.max(0, scoreRef.current - 5);
            setScore(scoreRef.current);
            return;
          }

          // fruit
          const pts = activePURef.current === 'double' ? 20 : 10;
          scoreRef.current += pts;
          setScore(scoreRef.current);
          showToast(`${it.emoji} +${pts}`, true);
          playCatch();

          const emoji = it.emoji;
          const slotIndex = bucketCountRef.current % 6;
          bucketCountRef.current += 1;
          const dropAnim = new Animated.Value(0);
          const row = Math.floor(slotIndex / FRUITS_PER_ROW);
          const targetY = 4 + row * (CAUGHT_FRUIT_SIZE + 2);
          Animated.timing(dropAnim, { toValue: targetY, duration: 300, useNativeDriver: false }).start();
          setBucketFruits(prev => [...prev.slice(-5), { id: idCounter++, emoji, slotIndex, dropAnim }]);

          setCollected(prev => {
            const updated = { ...prev, [it.key]: (prev[it.key as FruitKey] || 0) + 1 };
            collectedRef.current = updated;
            if (checkWin(updated, targetsRef.current)) {
              gameActiveRef.current = false;
              playLevelUp();
              setShowWinner(true);
            }
            return updated;
          });
        });
      }

      collisionRef.current = setTimeout(check, 50);
    };
    collisionRef.current = setTimeout(check, 50);
    return () => clearTimeout(collisionRef.current);
  }, [checkWin, items, activatePowerUp]);

  // Timer
  useEffect(() => {
    const t = getTimer(level);
    timeLeftRef.current = t;
    setTimeLeft(t);
    if (t === null) return;
    const tick = setInterval(() => {
      if (!gameActiveRef.current) { clearInterval(tick); return; }
      timeLeftRef.current = (timeLeftRef.current ?? 1) - 1;
      setTimeLeft(timeLeftRef.current);
      if ((timeLeftRef.current ?? 0) <= 0) {
        clearInterval(tick);
        gameActiveRef.current = false;
        setShowGameOver(true);
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [level, gameKey]);

  // Spawn loop
  useEffect(() => {
    gameActiveRef.current = true;
    const totalTime = getTimer(level);
    const loop = () => {
      if (!gameActiveRef.current) return;
      spawnItem(level);
      const interval = getSpawnInterval(level, timeLeftRef.current, totalTime);
      spawnTimerRef.current = setTimeout(loop, interval);
    };
    spawnTimerRef.current = setTimeout(loop, 400);
    return () => { clearTimeout(spawnTimerRef.current); gameActiveRef.current = false; };
  }, [level, gameKey, spawnItem]);

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gs) => {
      const newX = Math.max(0, Math.min(SCREEN_W - BUCKET_WIDTH, gs.moveX - BUCKET_WIDTH / 2));
      setBucketX(newX); bucketXRef.current = newX;
    },
  })).current;

  const resetState = (nextLevel: number) => {
    items.forEach(f => { f.animation.stop(); f.y.removeAllListeners(); });
    itemYRefs.current = {};
    setItems([]); itemsRef.current = [];
    setBucketFruits([]); bucketCountRef.current = 0;
    scoreRef.current = 0; setScore(0);
    setPenaltyCount(0);
    collectedRef.current = { strawberry: 0, apple: 0, banana: 0, mango: 0 };
    setCollected({ strawberry: 0, apple: 0, banana: 0, mango: 0 });
    const t = getTimer(nextLevel);
    timeLeftRef.current = t; setTimeLeft(t);
    gameActiveRef.current = true;
    activePURef.current = null; setActivePowerUp(null);
  };

  const handleRetry = () => {
    resetState(level);
    setShowGameOver(false);
    setGameKey(k => k + 1);
  };

  const handleNextLevel = () => {
    const next = level + 1;
    const nextTargets = getTargetsForLevel(next);
    resetState(next);
    setTargets(nextTargets); targetsRef.current = nextTargets;
    setLevel(next);
    setShowWinner(false);
    const ph = getPhase(next);
    setLevelUpMsg(`Level ${next} — ${PHASE_LABELS[ph]}`);
    playLevelUp();
    setTimeout(() => setLevelUpMsg(''), 2000);
  };

  const bgColor = {
    basic: '#0d2b1a', timer: '#0a1f3a', powerup: '#1a0a3e',
    obstacle: '#2a0a0a', endless: '#1a1a00',
  }[phase];

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onHome} style={styles.homeBtn}>
          <Text style={styles.homeBtnText}>🏠</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.levelText}>Level {level}</Text>
          <Text style={styles.phaseTag}>{PHASE_LABELS[phase]}</Text>
        </View>
        <View style={styles.headerRight}>
          {hasTimer && timeLeft !== null ? (
            <View style={[styles.timerBox, timeLeft <= 8 && styles.timerBoxDanger]}>
              <Text style={styles.timerText}>⏱ {timeLeft}s</Text>
            </View>
          ) : (
            <View style={styles.timerBox}>
              <Text style={styles.timerText}>∞</Text>
            </View>
          )}
          <Text style={styles.scoreText}>⭐ {score}</Text>
        </View>
      </View>

      {/* Scoreboard */}
      <View style={styles.scoreboard}>
        {FRUITS.map(f => (
          <View key={f.key} style={styles.scoreItem}>
            <Text style={styles.scoreEmoji}>{f.emoji}</Text>
            <View style={[styles.badge, collected[f.key] >= targets[f.key] && styles.badgeDone]}>
              <Text style={styles.badgeText}>{collected[f.key]}/{targets[f.key]}</Text>
            </View>
          </View>
        ))}
        {activePowerUp && (
          <View style={styles.puActive}>
            <Text style={styles.puActiveText}>
              {POWER_UPS.find(p => p.type === activePowerUp)?.emoji}
            </Text>
          </View>
        )}
      </View>

      {/* Game area */}
      <View style={styles.gameArea} {...panResponder.panHandlers}>

        {/* Falling items */}
        {items.map(item => (
          <Animated.Text
            key={item.id}
            style={[
              styles.fruit,
              { left: item.x, top: item.y },
              item.itemType === 'obstacle' && styles.obstacleItem,
              item.itemType === 'powerup'  && styles.powerupItem,
            ]}>
            {item.emoji}
          </Animated.Text>
        ))}

        {/* Bucket */}
        <View style={[styles.bucket, { left: bucketX, bottom: BUCKET_BOTTOM }]}>
          <View style={styles.bucketRim} />
          <View style={styles.bucketBody}>
            {bucketFruits.map(bf => {
              const col  = bf.slotIndex % FRUITS_PER_ROW;
              const slotX = col * SLOT_W + (SLOT_W - CAUGHT_FRUIT_SIZE) / 2;
              return (
                <Animated.Text
                  key={bf.id}
                  style={[styles.caughtFruit, { left: slotX, top: bf.dropAnim }]}>
                  {bf.emoji}
                </Animated.Text>
              );
            })}
          </View>
        </View>

        {/* Overlays */}
        {!!levelUpMsg && (
          <View style={styles.overlay}>
            <Text style={styles.overlayText}>{levelUpMsg}</Text>
          </View>
        )}
        {!!powerUpLabel && (
          <View style={[styles.overlay, styles.puOverlay]}>
            <Text style={styles.overlayText}>{powerUpLabel}</Text>
          </View>
        )}
        {!!hitMsg && (
          <View style={[styles.overlay, styles.hitOverlay]}>
            <Text style={styles.overlayText}>{hitMsg}</Text>
          </View>
        )}

        {/* Catch toast */}
        {!!catchToast && (
          <Animated.View style={[styles.catchToast, { opacity: toastAnim, transform: [{ translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
            <Text style={styles.catchToastText}>{catchToast}</Text>
          </Animated.View>
        )}
      </View>

      {/* Game Over Modal */}
      <Modal transparent animationType="fade" visible={showGameOver}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalEmoji}>⏰</Text>
            <Text style={styles.modalTitle}>Time's Up!</Text>
            <Text style={styles.modalSub}>Level {level} · ⭐ {score}</Text>
            <View style={styles.modalFruits}>
              {FRUITS.map(f => (
                <Text key={f.key} style={styles.modalFruitText}>
                  {f.emoji} {collected[f.key]}/{targets[f.key]}{collected[f.key] >= targets[f.key] ? ' ✅' : ''}
                </Text>
              ))}
            </View>
            <TouchableOpacity style={styles.actionBtn} onPress={handleRetry}>
              <Text style={styles.actionBtnText}>🔄 Try Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.homeModalBtn} onPress={onHome}>
              <Text style={styles.homeModalText}>🏠 Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Winner Modal */}
      <Modal transparent animationType="fade" visible={showWinner}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalEmoji}>🏆</Text>
            <Text style={styles.modalTitle}>Level {level} Clear!</Text>
            <Text style={styles.modalSub}>⭐ {score} pts{penaltyCount > 0 ? ` · 💥 ${penaltyCount} hits` : ''}</Text>
            <View style={styles.modalFruits}>
              {FRUITS.map(f => (
                <Text key={f.key} style={styles.modalFruitText}>
                  {f.emoji} {collected[f.key]}/{targets[f.key]} ✅
                </Text>
              ))}
            </View>
            <View style={styles.nextPhaseBox}>
              <Text style={styles.nextPhaseText}>
                Next: {PHASE_LABELS[getPhase(level + 1)]}
              </Text>
            </View>
            <TouchableOpacity style={styles.actionBtn} onPress={handleNextLevel}>
              <Text style={styles.actionBtnText}>Next Level ▶</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.homeModalBtn} onPress={onHome}>
              <Text style={styles.homeModalText}>🏠 Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container:    { flex: 1 },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6, backgroundColor: 'rgba(0,0,0,0.4)' },
  homeBtn:      { padding: 4 },
  homeBtnText:  { fontSize: 22 },
  headerCenter: { alignItems: 'center' },
  levelText:    { fontSize: 17, fontWeight: 'bold', color: '#ffe066' },
  phaseTag:     { fontSize: 11, color: '#aef', fontWeight: '600' },
  headerRight:  { alignItems: 'flex-end', gap: 2 },
  timerBox:     { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  timerBoxDanger: { backgroundColor: '#c0392b' },
  timerText:    { fontSize: 13, fontWeight: 'bold', color: '#fff' },
  scoreText:    { fontSize: 12, color: '#ffe066', fontWeight: '600' },
  scoreboard:   { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', paddingVertical: 6, paddingHorizontal: 4 },
  scoreItem:    { alignItems: 'center', gap: 2 },
  scoreEmoji:   { fontSize: 24 },
  badge:        { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 },
  badgeDone:    { backgroundColor: '#4caf50' },
  badgeText:    { fontSize: 10, color: '#fff', fontWeight: '700' },
  puActive:     { backgroundColor: '#7c3aed', borderRadius: 20, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  puActiveText: { fontSize: 20 },
  gameArea:     { flex: 1, position: 'relative' },
  fruit:        { position: 'absolute', fontSize: FRUIT_SIZE, width: FRUIT_SIZE + 16, height: FRUIT_SIZE + 16, textAlign: 'center' },
  obstacleItem: { opacity: 0.9 },
  powerupItem:  { opacity: 1 },
  bucket:       { position: 'absolute', width: BUCKET_WIDTH, alignItems: 'center' },
  bucketRim:    { width: BUCKET_WIDTH, height: 8, backgroundColor: '#8B4513', borderRadius: 4, borderWidth: 2, borderColor: '#5C2D00', zIndex: 2 },
  bucketBody:   { width: BUCKET_WIDTH - 6, height: BUCKET_HEIGHT, backgroundColor: '#A0522D', borderBottomLeftRadius: 14, borderBottomRightRadius: 14, borderLeftWidth: 2, borderRightWidth: 2, borderBottomWidth: 2, borderColor: '#5C2D00', overflow: 'hidden', position: 'relative' },
  caughtFruit:  { position: 'absolute', fontSize: CAUGHT_FRUIT_SIZE, width: CAUGHT_FRUIT_SIZE, height: CAUGHT_FRUIT_SIZE },
  overlay:      { position: 'absolute', top: '38%', alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.65)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  puOverlay:    { backgroundColor: 'rgba(100,20,180,0.8)' },
  hitOverlay:   { backgroundColor: 'rgba(180,20,20,0.8)' },
  overlayText:  { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  catchToast:   { position: 'absolute', bottom: 100, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20 },
  catchToastText: { fontSize: 20, fontWeight: 'bold', color: '#ffe066' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center' },
  modalBox:     { backgroundColor: '#1a2a1a', borderRadius: 20, padding: 28, alignItems: 'center', width: '80%', elevation: 12 },
  modalEmoji:   { fontSize: 56, marginBottom: 6 },
  modalTitle:   { fontSize: 28, fontWeight: 'bold', color: '#ffe066', marginBottom: 4 },
  modalSub:     { fontSize: 14, color: '#c8f5c8', marginBottom: 14 },
  modalFruits:  { gap: 5, marginBottom: 16, alignItems: 'center' },
  modalFruitText: { fontSize: 14, color: '#fff' },
  nextPhaseBox: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 5, marginBottom: 16 },
  nextPhaseText:{ fontSize: 13, color: '#aef', fontWeight: '600' },
  actionBtn:    { backgroundColor: '#f0a500', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 30, marginBottom: 10 },
  actionBtnText:{ fontSize: 17, fontWeight: 'bold', color: '#fff' },
  homeModalBtn: { paddingVertical: 6 },
  homeModalText:{ fontSize: 14, color: '#a0d8a0' },
});

export default GameScreen;
