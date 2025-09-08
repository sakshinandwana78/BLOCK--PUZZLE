import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';

const { width, height } = Dimensions.get('window');
const GRID_SIZE = 10;

const GameScreenTest = ({ navigation }) => {
  const [testState, setTestState] = useState('Loading...');
  
  // Test the same state initialization as original GameScreen
  const [grid, setGrid] = useState(() => 
    Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(null))
  );
  const [availableBlocks, setAvailableBlocks] = useState([]);
  const [animatedValues] = useState(() => 
    Array(3).fill().map(() => new Animated.Value(1))
  );
  
  // Test tutorial states
  const arrowScale = useRef(new Animated.Value(1)).current;
  const tutorialOverlayOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    console.log('GameScreenTest mounted successfully');
    console.log('Grid initialized:', grid.length);
    console.log('Animated values:', animatedValues.length);
    setTestState('Game Screen with Complex State Loaded!');
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Test Game Screen</Text>
      <Text style={styles.status}>{testState}</Text>
      
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.buttonText}>← Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  status: {
    fontSize: 18,
    color: '#4ECDC4',
    textAlign: 'center',
    marginBottom: 40,
  },
  backButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GameScreenTest;