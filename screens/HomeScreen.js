import React, { useState, useEffect } from 'react';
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

export default function HomeScreen({ navigation }) {

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <LinearGradient
        colors={['#0a0a0a', '#1a1a1a', '#2a2a2a', '#1a1a1a', '#0a0a0a']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        {/* Magical Sparkles and Stars */}
        <View style={styles.backgroundPattern}>
          {Array.from({ length: 30 }).map((_, i) => (
            <View
              key={`sparkle-${i}`}
              style={[
                styles.sparkle,
                {
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  opacity: 0.2 + Math.random() * 0.3,
                  transform: [{ scale: 0.5 + Math.random() * 0.8 }],
                },
              ]}
            >
              <Text style={styles.sparkleText}>✨</Text>
            </View>
          ))}
          {Array.from({ length: 15 }).map((_, i) => (
            <View
              key={`star-${i}`}
              style={[
                styles.star,
                {
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  opacity: 0.1 + Math.random() * 0.3,
                },
              ]}
            >
              <Text style={styles.starText}>⭐</Text>
            </View>
          ))}
        </View>
        
        {/* Glowing Particles */}
        <View style={styles.particleContainer}>
          {Array.from({ length: 20 }).map((_, i) => (
            <View
              key={`particle-${i}`}
              style={[
                styles.glowingParticle,
                {
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  backgroundColor: ['#FFD700', '#FF69B4', '#00FFFF', '#32CD32'][Math.floor(Math.random() * 4)],
                },
              ]}
            />
          ))}
        </View>

      {/* Colorful Floating Puzzle Blocks */}
      <View style={styles.decorativeContainer}>
        {/* L-shaped blocks */}
        <View style={[styles.floatingPuzzleBlock, styles.lBlock1]} />
        <View style={[styles.floatingPuzzleBlock, styles.lBlock2]} />
        
        {/* Square blocks */}
        <View style={[styles.floatingPuzzleBlock, styles.squareBlock1]} />
        <View style={[styles.floatingPuzzleBlock, styles.squareBlock2]} />
        
        {/* T-shaped blocks */}
        <View style={[styles.floatingPuzzleBlock, styles.tBlock1]} />
        <View style={[styles.floatingPuzzleBlock, styles.tBlock2]} />
        
        {/* Line blocks */}
        <View style={[styles.floatingPuzzleBlock, styles.lineBlock1]} />
        <View style={[styles.floatingPuzzleBlock, styles.lineBlock2]} />
        
        {/* Additional colorful blocks */}
        <View style={[styles.floatingPuzzleBlock, styles.extraBlock1]} />
        <View style={[styles.floatingPuzzleBlock, styles.extraBlock2]} />
        <View style={[styles.floatingPuzzleBlock, styles.extraBlock3]} />
        <View style={[styles.floatingPuzzleBlock, styles.extraBlock4]} />
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Game Title */}
        <View style={styles.titleContainer}>
          {/* 3D BLOCK Text with different colors for each letter */}
          <View style={styles.titleTextContainer}>
            {/* Crown on top of letter */}
            <Text style={styles.crownIcon}>👑</Text>
            <View style={styles.blockTextRow}>
              <Text style={[styles.blockLetter, { color: '#FF8C00' }]}>B</Text>
              <Text style={[styles.blockLetter, { color: '#FF0000' }]}>L</Text>
              <Text style={[styles.blockLetter, { color: '#FFD700' }]}>O</Text>
              <Text style={[styles.blockLetter, { color: '#1E90FF' }]}>C</Text>
              <Text style={[styles.blockLetter, { color: '#FF69B4' }]}>K</Text>
            </View>
            <Text style={styles.puzzleText}>PUZZLE</Text>
            {/* Subtitle moved here */}
            <Text style={styles.subtitle}>🎮 Drop, Fit & Conquer! 🏆</Text>
          </View>
        </View>
        <Text style={styles.version}>v1.0</Text>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={() => navigation.navigate('Game')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#FFD700', '#FF8C00']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>🎮 START GAME</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={() => navigation.navigate('MiniGame')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#FFD700', '#FF8C00']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>⚡ MINI GAME</Text>
            </LinearGradient>
          </TouchableOpacity>


        </View>

      </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundPattern: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  sparkle: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkleText: {
    fontSize: 12,
    color: '#FFD700',
    textShadowColor: '#FFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 3,
  },
  star: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  starText: {
    fontSize: 10,
    color: '#FFFFFF',
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 2,
  },
  particleContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  glowingParticle: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  decorativeContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  floatingPuzzleBlock: {
    position: 'absolute',
    borderRadius: 6,
    opacity: 0.4,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  // L-shaped blocks
  lBlock1: {
    backgroundColor: '#FF4444',
    width: 25,
    height: 25,
    top: '12%',
    left: '8%',
    transform: [{ rotate: '15deg' }],
  },
  lBlock2: {
    backgroundColor: '#44FF44',
    width: 20,
    height: 20,
    top: '65%',
    right: '12%',
    transform: [{ rotate: '-25deg' }],
  },
  // Square blocks
  squareBlock1: {
    backgroundColor: '#4444FF',
    width: 22,
    height: 22,
    top: '25%',
    right: '15%',
    transform: [{ rotate: '30deg' }],
  },
  squareBlock2: {
    backgroundColor: '#FFFF44',
    width: 18,
    height: 18,
    top: '78%',
    left: '15%',
    transform: [{ rotate: '-20deg' }],
  },
  // T-shaped blocks
  tBlock1: {
    backgroundColor: '#FF44FF',
    width: 24,
    height: 16,
    top: '35%',
    left: '5%',
    transform: [{ rotate: '45deg' }],
  },
  tBlock2: {
    backgroundColor: '#44FFFF',
    width: 20,
    height: 14,
    top: '55%',
    right: '8%',
    transform: [{ rotate: '-35deg' }],
  },
  // Line blocks
  lineBlock1: {
    backgroundColor: '#FF8844',
    width: 30,
    height: 8,
    top: '45%',
    left: '3%',
    transform: [{ rotate: '60deg' }],
  },
  lineBlock2: {
    backgroundColor: '#8844FF',
    width: 26,
    height: 6,
    top: '20%',
    left: '25%',
    transform: [{ rotate: '-45deg' }],
  },
  // Additional colorful blocks
  extraBlock1: {
    backgroundColor: '#44FF88',
    width: 16,
    height: 16,
    top: '8%',
    right: '5%',
    transform: [{ rotate: '20deg' }],
  },
  extraBlock2: {
    backgroundColor: '#FF8844',
    width: 14,
    height: 14,
    top: '88%',
    right: '20%',
    transform: [{ rotate: '-40deg' }],
  },
  extraBlock3: {
    backgroundColor: '#8844AA',
    width: 12,
    height: 12,
    top: '50%',
    left: '25%',
    transform: [{ rotate: '35deg' }],
  },
  extraBlock4: {
    backgroundColor: '#44AA88',
    width: 18,
    height: 10,
    top: '72%',
    right: '25%',
    transform: [{ rotate: '-15deg' }],
  },
  content: {
    alignItems: 'center',
    zIndex: 1,
    paddingHorizontal: 20,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },

  titleTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  blockTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockLetter: {
    fontSize: 64,
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: '#000000',
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 4,
    letterSpacing: 0,
    marginHorizontal: -2,
    transform: [{ rotateX: '10deg' }],
  },
  crownIcon: {
    fontSize: 36,
    position: 'absolute',
    top: -20,
    left: '30%',
    zIndex: 10,
    transform: [{ rotate: '-15deg' }],
  },
  puzzleText: {
    fontSize: 42,
    fontWeight: '800',
    color: '#87CEFA',
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: -5,
    textShadowColor: '#000000',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFD700',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 10,
    marginHorizontal: 20,
    letterSpacing: 1.2,
    lineHeight: 24,
    fontFamily: 'System',
    textShadowColor: '#FF8C00',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  version: {
    fontSize: 12,
    color: '#888888',
    fontWeight: '400',
    marginBottom: 50,
  },
  buttonContainer: {
    width: screenWidth * 0.7,
    alignItems: 'center',
  },
  button: {
    width: '100%',
    marginVertical: 8,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
  },
  buttonGradient: {
    paddingVertical: 15,
    paddingHorizontal: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  secondaryButton: {
    borderWidth: 2,
    borderColor: '#FFD700',
  },

  buttonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: '#000000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 2,
    textAlign: 'center',
  },
  bottomAdContainer: {
    alignItems: 'center',
    backgroundColor: '#111',
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: '#333',
    marginTop: 20,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});