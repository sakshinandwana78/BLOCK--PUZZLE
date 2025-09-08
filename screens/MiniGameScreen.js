import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
// import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const COLORS = ['#FF4757', '#3742FA', '#2ED573', '#FFA502', '#FF6348', '#A55EEA'];

export default function MiniGameScreen({ navigation }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameActive, setGameActive] = useState(false);
  const [blocks, setBlocks] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [totalBlocksSpawned, setTotalBlocksSpawned] = useState(0);
  const [blocksHit, setBlocksHit] = useState(0);
  const [missedBlocks, setMissedBlocks] = useState(0);
  const [perfectWin, setPerfectWin] = useState(false);
  const [perfectScore, setPerfectScore] = useState(0);
  const [showBannerAd, setShowBannerAd] = useState(false);
  
  const gameInterval = useRef(null);
  const blockInterval = useRef(null);
  const scoreAnimation = useRef(new Animated.Value(0));
  const comboAnimation = useRef(new Animated.Value(0));

  // Clean up blocks marked for removal
  useEffect(() => {
    const cleanupInterval = setInterval(() => {
      setBlocks(currentBlocks => 
        currentBlocks.filter(block => !block.shouldRemove)
      );
    }, 100);

    return () => clearInterval(cleanupInterval);
  }, []);

  // Start game
  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setGameActive(true);
    setGameOver(false);
    setBlocks([]);
    setTotalBlocksSpawned(0);
    setBlocksHit(0);
    setMissedBlocks(0);
    setPerfectWin(false);
    setPerfectScore(0);
    setShowBannerAd(true); // Show banner ad when game starts
    
    // Start timer
    gameInterval.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    // Start spawning blocks
    blockInterval.current = setInterval(spawnBlock, 800);
  };

  // End game
  const endGame = () => {
    setGameActive(false);
    setGameOver(true);
    if (gameInterval.current) clearInterval(gameInterval.current);
    if (blockInterval.current) clearInterval(blockInterval.current);
    
    // Check for perfect win (all blocks hit, none missed)
    let isPerfectWin = false;
    let calculatedPerfectScore = score;
    
    if (totalBlocksSpawned > 0 && missedBlocks === 0 && blocksHit === totalBlocksSpawned) {
      isPerfectWin = true;
      setPerfectWin(true);
      // Calculate perfect score: base score + perfect bonus
      const perfectBonus = totalBlocksSpawned * 50; // 50 bonus points per block
      calculatedPerfectScore = score + perfectBonus;
      setPerfectScore(calculatedPerfectScore);
    }
    
    // Update high score
    const finalScore = isPerfectWin ? calculatedPerfectScore : score;
    if (finalScore > highScore) {
      setHighScore(finalScore);
    }
  };

  // Spawn new block
  const spawnBlock = () => {
    const animatedValue = new Animated.Value(-60);
    const blockId = Date.now() + Math.random();
    const newBlock = {
      id: blockId,
      x: Math.random() * (screenWidth - 60),
      y: -60,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      speed: 2 + Math.random() * 3,
      animatedValue: animatedValue,
      shouldRemove: false,
      tapped: false,
    };
    
    // Add block to state and increment total spawned count
    setBlocks(prev => [...prev, newBlock]);
    setTotalBlocksSpawned(prev => prev + 1);
    
    // Start animation without cleanup callback
    setTimeout(() => {
      Animated.timing(animatedValue, {
        toValue: screenHeight + 60,
        duration: 3000 + Math.random() * 2000,
        useNativeDriver: false,
      }).start(() => {
        // Check if block was missed (not tapped) when animation completes
        setBlocks(currentBlocks => {
          const blockToRemove = currentBlocks.find(block => block.id === blockId);
          if (blockToRemove && !blockToRemove.tapped) {
            setMissedBlocks(prev => prev + 1);
          }
          return currentBlocks.map(block => 
            block.id === blockId ? { ...block, shouldRemove: true } : block
          );
        });
      });
    }, 16);
  };

  // Handle block tap with combo system
  const handleBlockTap = (blockId) => {
    const currentTime = Date.now();
    const timeDiff = currentTime - lastTapTime;
    
    // Calculate new values first
    let newCombo = combo;
    let shouldAnimateCombo = false;
    
    if (timeDiff < 1000 && combo < 5) {
      newCombo = combo + 1;
      shouldAnimateCombo = true;
    } else if (timeDiff >= 1000) {
      newCombo = 0;
    }
    
    // Calculate score with combo multiplier
    const basePoints = 10;
    const comboMultiplier = newCombo > 0 ? newCombo : 1;
    const points = basePoints * comboMultiplier;
    const newScore = score + points;
    
    // Update all state synchronously
    setCombo(newCombo);
    setLastTapTime(currentTime);
    setBlocks(prev => prev.map(block => 
      block.id === blockId ? { ...block, tapped: true, shouldRemove: true } : block
    ));
    setScore(newScore);
    setBlocksHit(prev => prev + 1);
    
    // Start animations after state updates (separate from state updates)
    setTimeout(() => {
      if (shouldAnimateCombo) {
        Animated.sequence([
          Animated.timing(comboAnimation.current, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(comboAnimation.current, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }),
        ]).start();
      }
      
      // Animate score increase
      Animated.sequence([
        Animated.timing(scoreAnimation.current, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scoreAnimation.current, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }, 0);
  };

  // Clean up intervals on unmount
  useEffect(() => {
    return () => {
      if (gameInterval.current) clearInterval(gameInterval.current);
      if (blockInterval.current) clearInterval(blockInterval.current);
    };
  }, []);

  return (
    <LinearGradient
      colors={['#000000', '#111111', '#222222']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0f0f23" />
      
      {/* Enhanced Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🎯 TAP BLOCKS!</Text>
      </View>

      {/* Enhanced Game Stats */}
      <View style={styles.statsContainer}>
        <LinearGradient
          colors={['#FF6B6B', '#FF8E53']}
          style={styles.statBox}
        >
          <Text style={styles.statLabel}>SCORE</Text>
          <Animated.View
            style={{
              transform: [{
                scale: scoreAnimation.current.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.3],
                })
              }]
            }}
          >
            <Text style={styles.statValue}>{score.toLocaleString()}</Text>
          </Animated.View>
        </LinearGradient>
        
        <LinearGradient
          colors={timeLeft <= 10 ? ['#FF4757', '#FF3838'] : ['#4ECDC4', '#44A08D']}
          style={styles.statBox}
        >
          <Text style={styles.statLabel}>TIME</Text>
          <Text style={[styles.statValue, timeLeft <= 10 && styles.urgentTime]}>{timeLeft}</Text>
        </LinearGradient>
        
        <LinearGradient
          colors={['#A55EEA', '#9C88FF']}
          style={styles.statBox}
        >
          <Text style={styles.statLabel}>BEST</Text>
          <Text style={styles.statValue}>{highScore.toLocaleString()}</Text>
        </LinearGradient>
      </View>
      
      {/* Combo Display */}
      {combo > 0 && gameActive && (
        <Animated.View
          style={[
            styles.comboContainer,
            {
              transform: [{
                scale: comboAnimation.current.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.2],
                })
              }]
            }
          ]}
        >
          <LinearGradient
            colors={['#FFD700', '#FFA500']}
            style={styles.comboBox}
          >
            <Text style={styles.comboText}>COMBO x{combo + 1}</Text>
          </LinearGradient>
        </Animated.View>
      )}

      {/* Game Area */}
      <View style={styles.gameArea}>
        {!gameActive && !gameOver && (
          <View style={styles.startScreen}>
            <Text style={styles.instructions}>
              🎮 Tap the falling blocks to score points!
            </Text>
            <Text style={styles.instructions}>
              ⚡ Chain taps quickly for combo multipliers!
            </Text>
            <Text style={styles.instructions}>
              ⏰ You have 30 seconds - how many can you catch?
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <LinearGradient
                colors={['#FFA500', '#FFD700']}
                style={styles.startButtonGradient}
              >
                <Text style={styles.startButtonText}>🚀 START GAME</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.exitButton} onPress={() => navigation.goBack()}>
              <LinearGradient
                colors={['#FF8C00', '#FFA500']}
                style={styles.exitButtonGradient}
              >
                <Text style={styles.exitButtonText}>🚪 EXIT GAME</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {gameActive && (
          <View style={styles.playArea}>
            {blocks.map(block => (
              <Animated.View
                key={block.id}
                style={[
                  styles.fallingBlock,
                  {
                    backgroundColor: block.color,
                    left: block.x,
                    top: block.animatedValue,
                  }
                ]}
              >
                <TouchableOpacity
                  style={styles.blockTouchArea}
                  onPress={() => handleBlockTap(block.id)}
                >
                  <Text style={styles.blockText}>TAP!</Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        )}

        {gameOver && (
          <View style={styles.gameOverScreen}>
            <LinearGradient
              colors={perfectWin ? ['#FFD700', '#FFA500'] : ['#2C3E50', '#34495E']}
              style={styles.gameOverModal}
            >
              {perfectWin ? (
                <>
                  <Text style={styles.perfectWinTitle}>🏆 PERFECT GAME! 🏆</Text>
                  <Text style={styles.perfectWinSubtitle}>You hit all {totalBlocksSpawned} blocks!</Text>
                  <Text style={styles.perfectWinScore}>Perfect Score: {perfectScore.toLocaleString()}</Text>
                  <Text style={styles.perfectBonus}>Bonus: +{(totalBlocksSpawned * 50).toLocaleString()} points!</Text>
                </>
              ) : (
                <>
                  <Text style={styles.gameOverTitle}>⏰ TIME'S UP!</Text>
                  <Text style={styles.finalScore}>Final Score: {score.toLocaleString()}</Text>
                  <Text style={styles.gameStats}>Blocks Hit: {blocksHit}/{totalBlocksSpawned}</Text>
                  {missedBlocks > 0 && (
                    <Text style={styles.missedBlocks}>Missed: {missedBlocks} blocks</Text>
                  )}
                </>
              )}
              {((perfectWin && perfectScore === highScore) || (!perfectWin && score === highScore)) && score > 0 && (
                <Text style={styles.newRecord}>🎉 NEW HIGH SCORE! 🎉</Text>
              )}
              <View style={styles.gameOverButtons}>
                <TouchableOpacity style={styles.playAgainButton} onPress={startGame}>
                  <LinearGradient
                    colors={['#FFA500', '#FFD700']}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.buttonText}>🎯 PLAY AGAIN</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.homeButton} 
                  onPress={() => navigation.navigate('Home')}
                >
                  <LinearGradient
                    colors={['#FF8C00', '#FFA500']}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.buttonText}>🏠 HOME</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        )}
      </View>
      
      {/* Banner Ad */}
      {showBannerAd && (
        <View style={styles.bannerAdContainer}>
          <BannerAd
            unitId={TestIds.BANNER}
            size={BannerAdSize.FULL_BANNER}
            requestOptions={{
              requestNonPersonalizedAdsOnly: false,
            }}
            onAdFailedToLoad={(error) => {
              console.log('Banner ad failed to load:', error);
            }}
          />
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00FFFF',
    textAlign: 'center',
    flex: 1,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  statBox: {
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  statLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 5,
    opacity: 0.9,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  urgentTime: {
    color: '#FFFF00',
    textShadowColor: '#FF0000',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  comboContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  comboBox: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  comboText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  startScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  instructions: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
    opacity: 0.9,
    lineHeight: 24,
  },
  startButton: {
    borderRadius: 25,
    marginTop: 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  startButtonGradient: {
    paddingHorizontal: 30,
    paddingVertical: 15,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  playArea: {
    flex: 1,
    position: 'relative',
  },
  fallingBlock: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  blockTouchArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  blockText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  gameOverScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  gameOverModal: {
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
    overflow: 'hidden',
  },
  gameOverTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF0080',
    marginBottom: 20,
    textAlign: 'center',
  },
  finalScore: {
    fontSize: 22,
    color: '#00FFFF',
    marginBottom: 15,
    fontWeight: '600',
  },
  newRecord: {
    fontSize: 18,
    color: '#FFD700',
    marginBottom: 30,
    textAlign: 'center',
    fontWeight: 'bold',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  gameOverButtons: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 10,
  },
  playAgainButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  homeButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  perfectWinTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  perfectWinSubtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '600',
  },
  perfectWinScore: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
  },
  perfectBonus: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  gameStats: {
    fontSize: 16,
    color: '#BDC3C7',
    textAlign: 'center',
    marginBottom: 5,
  },
  missedBlocks: {
    fontSize: 14,
    color: '#E74C3C',
    textAlign: 'center',
    marginBottom: 10,
  },
  exitButton: {
    borderRadius: 25,
    marginTop: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  exitButtonGradient: {
    paddingHorizontal: 30,
    paddingVertical: 15,
  },
  exitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  bannerAdContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
});