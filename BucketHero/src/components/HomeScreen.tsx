import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

interface Props {
  onPlay: () => void;
}

const HomeScreen: React.FC<Props> = ({ onPlay }) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a472a" />

      <Text style={styles.title}>🪣 Bucket Hero</Text>
      <Text style={styles.subtitle}>Catch the falling fruits!</Text>

      <View style={styles.fruitsRow}>
        {['🍓', '🍎', '🍌', '🥭'].map((f, i) => (
          <Text key={i} style={styles.fruitEmoji}>{f}</Text>
        ))}
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>🎯 Level 1 Targets</Text>
        <Text style={styles.infoText}>🍓 Strawberry × 4</Text>
        <Text style={styles.infoText}>🍎 Apple × 3</Text>
        <Text style={styles.infoText}>🍌 Banana × 2</Text>
        <Text style={styles.infoText}>🥭 Mango × 2</Text>
      </View>

      <TouchableOpacity style={styles.playBtn} onPress={onPlay} activeOpacity={0.85}>
        <Text style={styles.playText}>▶  PLAY</Text>
      </TouchableOpacity>

      <Text style={styles.hint}>Tilt your finger left & right to move the bucket</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a472a',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 6,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#c8f5c8',
    marginBottom: 28,
    letterSpacing: 0.5,
  },
  fruitsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 36,
  },
  fruitEmoji: {
    fontSize: 46,
  },
  infoBox: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    padding: 20,
    width: width * 0.75,
    marginBottom: 36,
    gap: 6,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffe066',
    marginBottom: 6,
    textAlign: 'center',
  },
  infoText: {
    fontSize: 15,
    color: '#fff',
    textAlign: 'center',
  },
  playBtn: {
    backgroundColor: '#f0a500',
    paddingHorizontal: 60,
    paddingVertical: 16,
    borderRadius: 40,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  playText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 2,
  },
  hint: {
    marginTop: 20,
    fontSize: 12,
    color: '#a0d8a0',
    textAlign: 'center',
  },
});

export default HomeScreen;
