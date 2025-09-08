import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  Vibration,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedGestureHandler,
  runOnJS,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import {
  PanGestureHandler,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
// import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

const { width, height } = Dimensions.get('window');
const GRID_SIZE = 8;
const CELL_SIZE = (width - 60) / GRID_SIZE;

// Define different block shapes with their patterns
const BLOCK_SHAPES = [
  // Single square
  { pattern: [[1]], color: '#00FFFF', name: 'single' },
  // 2x1 horizontal line
  { pattern: [[1, 1]], color: '#FF00FF', name: 'line2h' },
  // 3x1 horizontal line
  { pattern: [[1, 1, 1]], color: '#00FF00', name: 'line3h' },
  // 2x1 vertical line
  { pattern: [[1], [1]], color: '#FFFF00', name: 'line2v' },
  // 3x1 vertical line
  { pattern: [[1], [1], [1]], color: '#FF4500', name: 'line3v' },
  // L-shape
  { pattern: [[1, 0], [1, 0], [1, 1]], color: '#FF1493', name: 'L1' },
  // Reverse L-shape
  { pattern: [[0, 1], [0, 1], [1, 1]], color: '#00BFFF', name: 'L2' },
  // 2x2 square
  { pattern: [[1, 1], [1, 1]], color: '#32CD32', name: 'square2x2' },
  // T-shape
  { pattern: [[1, 1, 1], [0, 1, 0]], color: '#FF6347', name: 'T' },
  // Z-shape
  { pattern: [[1, 1, 0], [0, 1, 1]], color: '#9370DB', name: 'Z' },
];

const GameScreen = ({ navigation }) => {
  
  // Game state variables
  const [grid, setGrid] = useState(() => {
    console.log('Initializing grid...');
    try {
      const newGrid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(null));
      console.log('Grid initialized successfully:', newGrid.length);
      return newGrid;
    } catch (error) {
      console.error('Error initializing grid:', error);
      return [];
    }
  });
  const [availableBlocks, setAvailableBlocks] = useState([]);
  const [selectedBlockIndex, setSelectedBlockIndex] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes in seconds
  const [targetScore, setTargetScore] = useState(1000); // Target score to achieve
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [animatedValues] = useState(() => 
    Array(3).fill().map(() => new Animated.Value(1))
  );
  const [showConfetti, setShowConfetti] = useState(false);
  const confettiAnimations = useRef([]);
  const celebrationScale = useRef(new Animated.Value(0)).current;
  const celebrationOpacity = useRef(new Animated.Value(0)).current;
  
  // Create confetti particles
  const createConfetti = () => {
    const particles = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        id: i,
        x: new Animated.Value(Math.random() * width),
        y: new Animated.Value(-50),
        rotation: new Animated.Value(0),
        scale: new Animated.Value(Math.random() * 0.5 + 0.5),
        color: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][Math.floor(Math.random() * 6)]
      });
    }
    return particles;
  };
  
  const [confettiParticles] = useState(() => createConfetti());
  
  // Tutorial system states
  const [showTutorial, setShowTutorial] = useState(true);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [tutorialCompleted, setTutorialCompleted] = useState(false);
  const arrowScale = useRef(new Animated.Value(1)).current;
  const arrowOpacity = useRef(new Animated.Value(1)).current;
  const tutorialOverlayOpacity = useRef(new Animated.Value(0)).current;
  const emojiScale = useRef(new Animated.Value(1)).current;
  
  // Enhanced arrow animations
  const dragArrowX = useRef(new Animated.Value(0)).current;
  const dragArrowY = useRef(new Animated.Value(0)).current;
  const dragArrowOpacity = useRef(new Animated.Value(0)).current;
  const glowAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(1)).current;
  const shimmerAnimation = useRef(new Animated.Value(0)).current;
  const breathingAnimation = useRef(new Animated.Value(1)).current;
  const [highlightedBlock, setHighlightedBlock] = useState(null);
  const [highlightedGridCell, setHighlightedGridCell] = useState(null);
  
  // Drag and Drop states - Reanimated version
  const [draggedBlockIndex, setDraggedBlockIndex] = useState(null);
  const [gridLayout, setGridLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [originalBlockPositions, setOriginalBlockPositions] = useState({});
  
  // Reanimated shared values for smooth dragging
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const dragScale = useSharedValue(1);
  const dragOpacity = useSharedValue(1);
  const dragShadow = useSharedValue(0);
  const dragRotation = useSharedValue(0);
  const isDragging = useSharedValue(false);
  
  // Animated styles for dragged block
  const draggedBlockAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: dragX.value - 30 },
        { translateY: dragY.value - 30 },
        { scale: dragScale.value },
        { rotate: `${dragRotation.value}deg` },
      ],
      opacity: dragOpacity.value,
      shadowRadius: dragShadow.value,
      shadowOpacity: interpolate(dragShadow.value, [0, 15], [0.8, 1]),
      elevation: interpolate(dragShadow.value, [0, 15], [10, 20]),
    };
  });
  const [blockLayouts, setBlockLayouts] = useState([]);
  const draggedBlockPosition = useRef(new Animated.ValueXY()).current;
  const draggedBlockScale = useRef(new Animated.Value(1)).current;
  const draggedBlockOpacity = useRef(new Animated.Value(1)).current;
  
  // Tutorial steps configuration
  const tutorialSteps = [
    {
      id: 0,
      title: "Welcome! 👋",
      message: "Let's learn how to play this amazing block puzzle game!",
      emoji: "🎮",
      target: "header",
      arrowDirection: "down",
      showDragArrow: false
    },
    {
      id: 1,
      title: "Select a Block 🎯",
      message: "Tap on any block below to select it. Watch it glow!",
      emoji: "👆",
      target: "blocks",
      arrowDirection: "up",
      showDragArrow: false,
      highlightBlock: 0
    },
    {
      id: 2,
      title: "Rotate Block 🔄",
      message: "Tap the selected block again to rotate it. Try different angles!",
      emoji: "🌀",
      target: "selectedBlock",
      arrowDirection: "up",
      showDragArrow: false
    },
    {
      id: 3,
      title: "Place on Grid 📍",
      message: "Now tap anywhere on the grid to place your block!",
      emoji: "✨",
      target: "grid",
      arrowDirection: "down",
      showDragArrow: true,
      dragFrom: "blocks",
      dragTo: "grid",
      highlightGridCell: { row: 4, col: 4 }
    },
    {
      id: 4,
      title: "Score Points! 🎉",
      message: "Great! You earn points by filling rows and columns. Keep going!",
      emoji: "🏆",
      target: "score",
      arrowDirection: "down",
      showDragArrow: false
    },
    {
      id: 5,
      title: "Beat the Timer! ⏰",
      message: "Reach the target score before time runs out. You've got this!",
      emoji: "🚀",
      target: "timer",
      arrowDirection: "down",
      showDragArrow: false
    }
  ];

  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [blocksLayout, setBlocksLayout] = useState([]);
  const draggedBlockRef = useRef(null);

  // PanResponder for drag and drop functionality
  // Pan gesture handler for smooth dragging
  const panGestureHandler = useAnimatedGestureHandler({
    onStart: (event) => {
      'worklet';
      const blockIndex = runOnJS(findBlockIndexFromTouch)(event.absoluteX, event.absoluteY);
      if (blockIndex !== null) {
        runOnJS(setDraggedBlockIndex)(blockIndex);
        isDragging.value = true;
        
        // Store original position for snap-back
        const blockLayout = blocksLayout[blockIndex];
        if (blockLayout) {
          runOnJS(setOriginalBlockPositions)({
            x: blockLayout.x + blockLayout.width / 2,
            y: blockLayout.y + blockLayout.height / 2
          });
        }
        
        // Set initial position
        dragX.value = event.absoluteX;
        dragY.value = event.absoluteY;
        
        // Visual feedback animations
        dragScale.value = withSpring(1.1, { damping: 15, stiffness: 200 });
        dragOpacity.value = withTiming(0.8, { duration: 150 });
        dragShadow.value = withTiming(15, { duration: 150 });
        dragRotation.value = withSpring(Math.random() * 10 - 5, { damping: 12 });
        
        // Haptic feedback
        runOnJS(Vibration.vibrate)(50);
      }
    },
    onActive: (event) => {
      'worklet';
      if (isDragging.value) {
        dragX.value = event.absoluteX;
        dragY.value = event.absoluteY;
      }
    },
    onEnd: (event) => {
      'worklet';
      if (isDragging.value && draggedBlockIndex !== null) {
        const dropSuccess = runOnJS(handleDrop)(event.absoluteX, event.absoluteY);
        
        if (!dropSuccess) {
          // Snap back animation
          dragX.value = withSpring(originalBlockPositions.x, { damping: 15, stiffness: 200 });
          dragY.value = withSpring(originalBlockPositions.y, { damping: 15, stiffness: 200 });
        }
        
        // Reset visual feedback
        dragScale.value = withSpring(1, { damping: 15, stiffness: 200 });
        dragOpacity.value = withTiming(1, { duration: 200 });
        dragShadow.value = withTiming(0, { duration: 200 });
        dragRotation.value = withSpring(0, { damping: 12 });
        
        isDragging.value = false;
        runOnJS(resetDragState)();
        
        // Haptic feedback for drop
        runOnJS(Vibration.vibrate)(dropSuccess ? [0, 100] : [0, 50, 50, 50]);
      }
    },
  });

  // Initialize game with 3 random blocks
  useEffect(() => {
    generateNewBlocks();
  }, []);

  // Timer countdown logic
  useEffect(() => {
    if (gameOver || gameWon) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameOver, gameWon]);

  // Confetti animation function
  const startConfettiAnimation = () => {
    setShowConfetti(true);
    
    // Animate celebration popup
    Animated.parallel([
      Animated.spring(celebrationScale, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(celebrationOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start();
    
    // Animate confetti particles
    const animations = confettiParticles.map(particle => {
      return Animated.parallel([
        Animated.timing(particle.y, {
          toValue: height + 100,
          duration: 3000 + Math.random() * 2000,
          useNativeDriver: true,
        }),
        Animated.timing(particle.rotation, {
          toValue: Math.random() * 10,
          duration: 3000,
          useNativeDriver: true,
        })
      ]);
    });
    
    Animated.stagger(50, animations).start(() => {
      // Reset confetti after animation
      setTimeout(() => {
        setShowConfetti(false);
        celebrationScale.setValue(0);
        celebrationOpacity.setValue(0);
        confettiParticles.forEach(particle => {
          particle.y.setValue(-50);
          particle.rotation.setValue(0);
        });
      }, 1000);
    });
  };

  // Tutorial animation functions
  const startTutorialAnimations = () => {
    // Animate tutorial overlay
    Animated.timing(tutorialOverlayOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    
    // Animate arrow pulsing
    const arrowPulse = Animated.loop(
      Animated.sequence([
        Animated.timing(arrowScale, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(arrowScale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        })
      ])
    );
    arrowPulse.start();
    
    // Animate emoji bouncing
    const emojiBounce = Animated.loop(
      Animated.sequence([
        Animated.timing(emojiScale, {
          toValue: 1.3,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(emojiScale, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        })
      ])
    );
    emojiBounce.start();
    
    // Start glow animation for highlighted elements
    const glowPulse = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnimation, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnimation, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        })
      ])
    );
    glowPulse.start();
    
    // Start pulse animation for highlighted elements
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1.15,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        })
      ])
    );
    pulse.start();
    
    // Shimmer effect for enhanced visual appeal
    const shimmer = Animated.loop(
      Animated.timing(shimmerAnimation, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );
    shimmer.start();
    
    // Breathing animation for subtle movement
    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(breathingAnimation, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(breathingAnimation, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        })
      ])
    );
    breathing.start();
    
    // Start drag arrow animation if needed
    const currentStep = tutorialSteps[tutorialStep];
    if (currentStep?.showDragArrow) {
      startDragArrowAnimation();
    }
  };
  
  // Drag arrow animation
  const startDragArrowAnimation = () => {
    // Reset drag arrow position
    dragArrowX.setValue(0);
    dragArrowY.setValue(0);
    dragArrowOpacity.setValue(1);
    
    // Create smooth drag path animation
    const dragAnimation = Animated.loop(
      Animated.sequence([
        // Start position (block area)
        Animated.timing(dragArrowOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        // Move to grid area
        Animated.parallel([
          Animated.timing(dragArrowX, {
            toValue: 50,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(dragArrowY, {
            toValue: -200,
            duration: 2000,
            useNativeDriver: true,
          })
        ]),
        // Fade out at destination
        Animated.timing(dragArrowOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        // Reset position
        Animated.timing(dragArrowX, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.timing(dragArrowY, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
        // Wait before next cycle
        Animated.delay(1000)
      ])
    );
    dragAnimation.start();
  };
  
  const nextTutorialStep = () => {
    if (tutorialStep < tutorialSteps.length - 1) {
      const nextStep = tutorialStep + 1;
      setTutorialStep(nextStep);
      
      // Update highlights based on new step
      const step = tutorialSteps[nextStep];
      if (step.highlightBlock !== undefined) {
        setHighlightedBlock(step.highlightBlock);
      } else {
        setHighlightedBlock(null);
      }
      
      if (step.highlightGridCell) {
        setHighlightedGridCell(step.highlightGridCell);
      } else {
        setHighlightedGridCell(null);
      }
    } else {
      completeTutorial();
    }
  };
  
  const completeTutorial = () => {
    setShowTutorial(false);
    setTutorialCompleted(true);
    setHighlightedBlock(null);
    setHighlightedGridCell(null);
    // Stop all animations
     glowAnimation.stopAnimation();
     pulseAnimation.stopAnimation();
     shimmerAnimation.stopAnimation();
     breathingAnimation.stopAnimation();
     dragArrowOpacity.stopAnimation();
    Animated.timing(tutorialOverlayOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };
  
  const skipTutorial = () => {
    setShowTutorial(false);
    setTutorialCompleted(true);
    setHighlightedBlock(null);
    setHighlightedGridCell(null);
    // Stop all animations
     glowAnimation.stopAnimation();
     pulseAnimation.stopAnimation();
     shimmerAnimation.stopAnimation();
     breathingAnimation.stopAnimation();
     dragArrowOpacity.stopAnimation();
    Animated.timing(tutorialOverlayOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };
  
  // Start tutorial animations when tutorial is shown
  useEffect(() => {
    if (showTutorial) {
      startTutorialAnimations();
      
      // Set initial highlights
      const step = tutorialSteps[tutorialStep];
      if (step.highlightBlock !== undefined) {
        setHighlightedBlock(step.highlightBlock);
      }
      if (step.highlightGridCell) {
        setHighlightedGridCell(step.highlightGridCell);
      }
    }
  }, [showTutorial, tutorialStep]);

  // Check for win condition when score changes
  useEffect(() => {
    if (score >= targetScore && !gameOver) {
      setGameWon(true);
      startConfettiAnimation();
    }
  }, [score, targetScore, gameOver]);

  // Generate 3 new random blocks
  const generateNewBlocks = () => {
    const newBlocks = [];
    for (let i = 0; i < 3; i++) {
      const randomShape = BLOCK_SHAPES[Math.floor(Math.random() * BLOCK_SHAPES.length)];
      newBlocks.push({
        ...randomShape,
        id: Date.now() + i,
        placed: false,
      });
    }
    setAvailableBlocks(newBlocks);
    setSelectedBlockIndex(null);
  };

  // Handle block selection with animation
  const handleBlockSelect = (index) => {
    if (availableBlocks[index].placed) return;
    
    // Handle rotation if same block is selected again
    if (selectedBlockIndex === index && showTutorial && tutorialStep === 2) {
      // Rotate block logic would go here
      setTimeout(() => nextTutorialStep(), 1000);
      return;
    }
    
    setSelectedBlockIndex(index);
    
    // Tutorial progression with automatic step management
    if (showTutorial) {
      if (tutorialStep === 1) {
        // Clear block highlight after selection
        setHighlightedBlock(null);
        setTimeout(() => nextTutorialStep(), 1000);
      } else if (tutorialStep === 4) {
        // Auto-progress after score tutorial
        setTimeout(() => nextTutorialStep(), 2000);
      } else if (tutorialStep === 5) {
        // Complete tutorial after timer explanation
        setTimeout(() => completeTutorial(), 2000);
      }
    }
    
    // Animate selection
    Animated.sequence([
      Animated.timing(animatedValues[index], {
        toValue: 1.2,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValues[index], {
        toValue: 1.1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Check if a block can be placed at the given position
  const canPlaceBlock = (blockPattern, startRow, startCol) => {
    for (let row = 0; row < blockPattern.length; row++) {
      for (let col = 0; col < blockPattern[row].length; col++) {
        if (blockPattern[row][col] === 1) {
          const gridRow = startRow + row;
          const gridCol = startCol + col;
          
          // Check bounds
          if (gridRow >= GRID_SIZE || gridCol >= GRID_SIZE || gridRow < 0 || gridCol < 0) {
            return false;
          }
          
          // Check if cell is already occupied
          if (grid[gridRow][gridCol] !== null) {
            return false;
          }
        }
      }
    }
    return true;
  };

  // Place block on the grid
  const placeBlock = (blockPattern, blockColor, startRow, startCol) => {
    const newGrid = grid.map(row => [...row]);
    
    for (let row = 0; row < blockPattern.length; row++) {
      for (let col = 0; col < blockPattern[row].length; col++) {
        if (blockPattern[row][col] === 1) {
          const gridRow = startRow + row;
          const gridCol = startCol + col;
          newGrid[gridRow][gridCol] = blockColor;
        }
      }
    }
    
    setGrid(newGrid);
    
    // Clear completed rows and columns
    clearCompletedLines(newGrid);
  };

  // Clear completed rows and columns
  const clearCompletedLines = (currentGrid) => {
    let newGrid = currentGrid.map(row => [...row]);
    let linesCleared = 0;
    
    // Check rows
    for (let row = 0; row < GRID_SIZE; row++) {
      if (newGrid[row].every(cell => cell !== null)) {
        newGrid[row] = Array(GRID_SIZE).fill(null);
        linesCleared++;
      }
    }
    
    // Check columns
    for (let col = 0; col < GRID_SIZE; col++) {
      if (newGrid.every(row => row[col] !== null)) {
        for (let row = 0; row < GRID_SIZE; row++) {
          newGrid[row][col] = null;
        }
        linesCleared++;
      }
    }
    
    if (linesCleared > 0) {
      setGrid(newGrid);
      setScore(prev => prev + linesCleared * 100);
    }
  };

  // Find the best placement position for a block near the tapped cell
  const findBestPlacement = (blockPattern, targetRow, targetCol) => {
    const blockHeight = blockPattern.length;
    const blockWidth = blockPattern[0].length;
    
    // Try different offsets to find a valid placement
    for (let offsetRow = 0; offsetRow < blockHeight; offsetRow++) {
      for (let offsetCol = 0; offsetCol < blockWidth; offsetCol++) {
        // Check if this offset position has a block cell
        if (blockPattern[offsetRow][offsetCol] === 1) {
          const startRow = targetRow - offsetRow;
          const startCol = targetCol - offsetCol;
          
          // Check if we can place the block at this position
          if (canPlaceBlock(blockPattern, startRow, startCol)) {
            return { row: startRow, col: startCol };
          }
        }
      }
    }
    return null;
  };

  // Handle grid cell tap
  const handleGridCellTap = (row, col) => {
    if (gameOver || gameWon || selectedBlockIndex === null) {
      return;
    }
    
    const selectedBlock = availableBlocks[selectedBlockIndex];
    if (selectedBlock.placed) return;
    
    // Try to find the best placement position
    const placement = findBestPlacement(selectedBlock.pattern, row, col);
    
    if (placement) {
      // Place the block
      placeBlock(selectedBlock.pattern, selectedBlock.color, placement.row, placement.col);
      
      // Mark block as placed
      const updatedBlocks = [...availableBlocks];
      updatedBlocks[selectedBlockIndex].placed = true;
      setAvailableBlocks(updatedBlocks);
      
      // Reset selection animation
      Animated.timing(animatedValues[selectedBlockIndex], {
        toValue: 0.5,
        duration: 200,
        useNativeDriver: true,
      }).start();
      
      setSelectedBlockIndex(null);
      
      // Tutorial progression with enhanced feedback
      if (showTutorial) {
        // Clear current highlights
        setHighlightedBlock(null);
        setHighlightedGridCell(null);
        
        // Show success feedback
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 1.3,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
        
        if (tutorialStep === 3) {
          setTimeout(() => nextTutorialStep(), 1500);
        } else if (tutorialStep < tutorialSteps.length - 1) {
          setTimeout(() => nextTutorialStep(), 1000);
        } else {
          setTimeout(() => completeTutorial(), 1500);
        }
      }
      
      // Check if all blocks are placed
      if (updatedBlocks.every(block => block.placed)) {
        setTimeout(() => {
          generateNewBlocks();
          // Reset animations
          animatedValues.forEach(anim => anim.setValue(1));
        }, 500);
      }
    } else {
      // Show error feedback for invalid placement during tutorial
      if (showTutorial) {
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 0.8,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        Alert.alert('Invalid Placement', 'Cannot place block here!');
      }
    }
  };

  // Drag and drop helper functions
  const findBlockIndexFromTouch = (touchX, touchY) => {
    for (let i = 0; i < blocksLayout.length; i++) {
      const layout = blocksLayout[i];
      if (layout && 
          touchX >= layout.x && 
          touchX <= layout.x + layout.width &&
          touchY >= layout.y && 
          touchY <= layout.y + layout.height) {
        return i;
      }
    }
    return null;
  };

  const resetDragState = () => {
    isDragging.value = false;
    setDraggedBlockIndex(null);
    dragX.value = 0;
    dragY.value = 0;
    setDragOffset({ x: 0, y: 0 });
  };

  const handleDrop = (dropX, dropY) => {
    if (draggedBlockIndex === null) return;
    
    const draggedBlock = availableBlocks[draggedBlockIndex];
    if (!draggedBlock || draggedBlock.placed) return;
    
    // Check if drop is within grid bounds
    if (dropX >= gridLayout.x && 
        dropX <= gridLayout.x + gridLayout.width &&
        dropY >= gridLayout.y && 
        dropY <= gridLayout.y + gridLayout.height) {
      
      // Calculate grid cell position
      const relativeX = dropX - gridLayout.x;
      const relativeY = dropY - gridLayout.y;
      const col = Math.floor(relativeX / CELL_SIZE);
      const row = Math.floor(relativeY / CELL_SIZE);
      
      // Ensure within grid bounds
      if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
        // Try to find the best placement position
        const placement = findBestPlacement(draggedBlock.pattern, row, col);
        
        if (placement) {
          // Place the block
          placeBlock(draggedBlock.pattern, draggedBlock.color, placement.row, placement.col);
          
          // Mark block as placed
          const updatedBlocks = [...availableBlocks];
          updatedBlocks[draggedBlockIndex].placed = true;
          setAvailableBlocks(updatedBlocks);
          
          // Reset selection animation
          Animated.timing(animatedValues[draggedBlockIndex], {
            toValue: 0.5,
            duration: 200,
            useNativeDriver: true,
          }).start();
          
          // Check if all blocks are placed
          if (updatedBlocks.every(block => block.placed)) {
            setTimeout(() => {
              generateNewBlocks();
              // Reset animations
              animatedValues.forEach(anim => anim.setValue(1));
            }, 500);
          }
        }
      }
    }
  };

  // Skip current block
  const skipBlock = () => {
    if (selectedBlockIndex === null) return;
    
    const updatedBlocks = [...availableBlocks];
    updatedBlocks[selectedBlockIndex].placed = true;
    setAvailableBlocks(updatedBlocks);
    
    // Reset selection animation
    Animated.timing(animatedValues[selectedBlockIndex], {
      toValue: 0.5,
      duration: 200,
      useNativeDriver: true,
    }).start();
    
    setSelectedBlockIndex(null);
    
    // Check if all blocks are placed/skipped
    if (updatedBlocks.every(block => block.placed)) {
      setTimeout(() => {
        generateNewBlocks();
        // Reset animations
        animatedValues.forEach(anim => anim.setValue(1));
      }, 500);
    }
  };

  // Reset game function
  const resetGame = () => {
    setGrid(Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(null)));
    setScore(0);
    setTimeLeft(120);
    setGameOver(false);
    setGameWon(false);
    setSelectedBlockIndex(null);
    generateNewBlocks();
    animatedValues.forEach(anim => anim.setValue(1));
  };

  // Exit function to go back to home screen
  const exitGame = () => {
    navigation.goBack();
  };

  // Render a single grid cell
  const renderGridCell = (row, col) => {
    const cellColor = grid[row][col];
    const isHighlighted = highlightedGridCell && 
      highlightedGridCell.row === row && 
      highlightedGridCell.col === col;
    
    const glowOpacity = glowAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 1]
    });
    
    const shimmerOpacity = shimmerAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.4, 1]
    });
    
    return (
      <Animated.View
        key={`${row}-${col}`}
        style={[
          isHighlighted && {
            transform: [{ scale: pulseAnimation }, { scaleY: breathingAnimation }],
            shadowColor: 'rgba(255, 215, 0, 0.4)',
            shadowOffset: { width: 0, height: 0 },
            shadowRadius: 8,
            shadowOpacity: 0.3,
            elevation: 3,
            backgroundColor: 'rgba(255, 215, 0, 0.02)',
            borderRadius: 2,
          }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.gridCell,
            {
              backgroundColor: cellColor || (isHighlighted ? '#001111' : '#1a1a1a'),
            shadowColor: cellColor || (isHighlighted ? 'rgba(255, 215, 0, 0.3)' : 'transparent'),
            shadowOpacity: cellColor ? 0.8 : (isHighlighted ? 0.1 : 0),
            shadowRadius: isHighlighted ? 4 : 12,
            elevation: cellColor ? 5 : (isHighlighted ? 1 : 0),
            borderWidth: isHighlighted ? 0.5 : 2,
            borderColor: isHighlighted ? 'rgba(255, 215, 0, 0.3)' : '#00FFFF',
              opacity: isHighlighted ? shimmerOpacity : 1,
            },
          ]}
          onPress={() => handleGridCellTap(row, col)}
        />
        {isHighlighted && (
          <Animated.View
            style={[
              styles.highlightOverlay,
              {
                opacity: glowOpacity,
                transform: [{ scale: pulseAnimation }],
              },
            ]}
          />
        )}
      </Animated.View>
    );
  };

  // Render a block pattern
  const renderBlockPattern = (pattern, color, scale = 1) => {
    const blockCellSize = 20 * scale;
    return (
      <View style={styles.blockPattern}>
        {pattern.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.blockRow}>
            {row.map((cell, colIndex) => (
              <View
                key={colIndex}
                style={[
                  styles.blockCell,
                  {
                    width: blockCellSize,
                    height: blockCellSize,
                    backgroundColor: cell === 1 ? color : 'transparent',
                    shadowColor: cell === 1 ? color : 'transparent',
                    shadowOpacity: cell === 1 ? 0.8 : 0,
                    elevation: cell === 1 ? 3 : 0,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>
    );
  };

  return (
    <GestureHandlerRootView style={styles.container}>


      {/* Header with score, timer, and target */}
      <View style={styles.header}>
        <Text style={styles.title}>Drop Fit & Conquer</Text>
        <View style={styles.gameInfo}>
          <Text style={styles.score}>Score: {score}</Text>
          <Text style={styles.target}>Target: {targetScore}</Text>
          <Text style={[styles.timer, timeLeft <= 30 ? styles.timerWarning : null]}>
            Time: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </Text>
        </View>
      </View>



      {/* Game Grid */}
      <View 
        style={styles.gridContainer}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          // Use measureInWindow to get absolute coordinates
          event.target.measureInWindow((x, y) => {
            setGridLayout({ x, y, width, height });
          });
        }}
      >
        {Array(GRID_SIZE).fill().map((_, row) => (
          <View key={row} style={styles.gridRow}>
            {Array(GRID_SIZE).fill().map((_, col) => renderGridCell(row, col))}
          </View>
        ))}
      </View>

      {/* Available Blocks */}
          <View style={styles.blocksContainer}>
        <Text style={styles.instructionsText}>💡 Fill complete rows and columns to earn points!</Text>
        <Text style={styles.blocksInstructions}>👆 Tap a block and place it on the grid</Text>
        <PanGestureHandler onGestureEvent={panGestureHandler}>
          <Animated.View style={styles.blocksRow}>
          {availableBlocks.map((block, index) => {
            const isHighlighted = highlightedBlock === index;
            const glowOpacity = glowAnimation.interpolate({
              inputRange: [0, 1],
              outputRange: [0.4, 1]
            });
            const shimmerOpacity = shimmerAnimation.interpolate({
              inputRange: [0, 1],
              outputRange: [0.4, 1]
            });
            
            return (
              <Animated.View
                key={block.id}
                style={[
                  styles.blockContainer,
                  {
                    transform: [
                      { scale: animatedValues[index] },
                      ...(isHighlighted ? [{ scale: pulseAnimation }, { scaleX: breathingAnimation }] : [])
                    ],
                    opacity: block.placed ? 0.3 : (draggedBlockIndex === index ? 0.5 : 1),
                    shadowColor: isHighlighted ? '#FFD700' : 'transparent',
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: isHighlighted ? 8 : 0,
        shadowOpacity: isHighlighted ? glowOpacity * 0.3 : 0,
        elevation: isHighlighted ? 5 : 0,
                  },
                ]}
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  // Use measureInWindow to get absolute coordinates
                  event.target.measureInWindow((x, y) => {
                    const newBlocksLayout = [...blocksLayout];
                    newBlocksLayout[index] = { x, y, width, height };
                    setBlocksLayout(newBlocksLayout);
                  });
                }}
              >
                <View
                  style={[
                    styles.blockTouchable,
                    {
                      borderColor: selectedBlockIndex === index ? '#00FFFF' : (isHighlighted ? '#00FFFF' : '#00FFFF'),
                      borderWidth: selectedBlockIndex === index ? 3 : (isHighlighted ? 2 : 1),
                      backgroundColor: selectedBlockIndex === index ? 'rgba(0, 255, 255, 0.2)' : (isHighlighted ? 'rgba(0, 255, 255, 0.1)' : 'rgba(0, 255, 255, 0.05)'),
        shadowColor: '#00FFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: selectedBlockIndex === index ? 10 : (isHighlighted ? 5 : 3),
        shadowOpacity: selectedBlockIndex === index ? 0.6 : (isHighlighted ? 0.3 : 0.2),
        elevation: selectedBlockIndex === index ? 5 : (isHighlighted ? 3 : 2),
                      opacity: isHighlighted ? shimmerOpacity : 1,
                    },
                  ]}
                >
                  {renderBlockPattern(block.pattern, block.color, 1.5)}
                </View>
                {isHighlighted && (
                  <Animated.View
                    style={[
                      styles.blockHighlightOverlay,
                      {
                        opacity: glowOpacity,
                        transform: [{ scale: pulseAnimation }],
                      },
                    ]}
                  />
                )}
              </Animated.View>
            );
          })}
          </Animated.View>
        </PanGestureHandler>
        
        {/* Skip button */}
        {selectedBlockIndex !== null && (
          <TouchableOpacity style={styles.skipButton} onPress={skipBlock}>
            <Text style={styles.skipButtonText}>Skip Block</Text>
          </TouchableOpacity>
        )}
        
        {/* Game control buttons */}
        <View style={styles.gameControlsContainer}>
          <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
            <Text style={styles.resetButtonText}>Reset Game</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.exitButton} onPress={exitGame}>
            <Text style={styles.exitButtonText}>Exit</Text>
          </TouchableOpacity>
         </View>
         
         {/* Bottom Banner Ad */}
         <View style={styles.bottomAdContainer}>
           <BannerAd
             unitId={TestIds.BANNER} // Use TestIds.BANNER for testing, replace with your actual ad unit ID
             size={BannerAdSize.BANNER}
             requestOptions={{
               requestNonPersonalizedAdsOnly: false,
             }}
             onAdFailedToLoad={(error) => console.log('Bottom banner ad failed:', error)}
           />
         </View>
       </View>

       {/* Game Over Overlay */}
       {(gameOver || gameWon) && (
         <View style={styles.gameOverOverlay}>
           {/* Fireworks Background */}
           {gameWon && (
             <View style={styles.fireworksContainer}>
               <Text style={styles.firework1}>✨</Text>
               <Text style={styles.firework2}>🎆</Text>
               <Text style={styles.firework3}>✨</Text>
               <Text style={styles.firework4}>🎇</Text>
               <Text style={styles.firework5}>✨</Text>
               <Text style={styles.firework6}>🎆</Text>
             </View>
           )}
           
           <View style={gameWon ? styles.winModal : styles.gameOverModal}>
             {/* Trophy/Crown for winning */}
             {gameWon && (
               <View style={styles.trophyContainer}>
                 <Text style={styles.trophy}>👑</Text>
                 <Text style={styles.sparkles}>✨ ⭐ ✨</Text>
               </View>
             )}
             
             <Text style={gameWon ? styles.winTitle : styles.gameOverTitle}>
               {gameWon ? 'YOU WIN!' : '⏰ Time\'s Up!'}
             </Text>
             
             {gameWon && (
               <Text style={styles.winSubtitle}>🎉 AMAZING! 🎉</Text>
             )}
             
             <Text style={styles.gameOverMessage}>
               {gameWon 
                 ? `Fantastic! You reached ${targetScore} points! You\'re a Block Puzzle Champion!` 
                 : `Game Over! You scored ${score} points but needed ${targetScore}.`
               }
             </Text>
             <Text style={gameWon ? styles.winFinalScore : styles.finalScore}>Final Score: {score}</Text>
             
             <View style={styles.gameOverButtons}>
               <TouchableOpacity style={styles.playAgainButton} onPress={resetGame}>
                 <Text style={styles.playAgainButtonText}>🔄 Play Again</Text>
               </TouchableOpacity>
               
               <TouchableOpacity style={styles.miniGameButton} onPress={() => navigation.navigate('MiniGameScreen')}>
                 <Text style={styles.miniGameButtonText}>🎮 Mini Game</Text>
               </TouchableOpacity>
               
               <TouchableOpacity style={styles.exitButton} onPress={exitGame}>
                 <Text style={styles.exitButtonText}>🏠 Exit</Text>
               </TouchableOpacity>
             </View>
           </View>
         </View>
       )}
       
       {/* Enhanced Tutorial Overlay */}
       {showTutorial && (
         <Animated.View 
           style={[
             styles.tutorialOverlay,
             { opacity: tutorialOverlayOpacity }
           ]}
         >
           {/* Enhanced Tutorial Content */}
           <Animated.View style={[
             styles.tutorialContent,
             {
               transform: [{ scale: breathingAnimation }],
               shadowOpacity: glowAnimation.interpolate({
                 inputRange: [0, 1],
                 outputRange: [0.3, 0.8],
               }),
             }
           ]}>
             <Animated.Text 
               style={[
                 styles.tutorialEmoji,
                 {
                   transform: [
                     { scale: emojiScale },
                     { rotate: shimmerAnimation.interpolate({
                       inputRange: [0, 1],
                       outputRange: ['0deg', '10deg'],
                     })}
                   ]
                 }
               ]}
             >
               {tutorialSteps[tutorialStep]?.emoji}
             </Animated.Text>
             
             <Text style={styles.tutorialTitle}>
               {tutorialSteps[tutorialStep]?.title}
             </Text>
             
             <Text style={styles.tutorialMessage}>
               {tutorialSteps[tutorialStep]?.message}
             </Text>
             
             <View style={styles.tutorialProgress}>
               <Text style={styles.progressText}>
                 Step {tutorialStep + 1} of {tutorialSteps.length}
               </Text>
               <View style={styles.progressBar}>
                 <Animated.View
                   style={[
                     styles.progressFill,
                     {
                       width: `${((tutorialStep + 1) / tutorialSteps.length) * 100}%`,
                       opacity: shimmerAnimation,
                     }
                   ]}
                 />
               </View>
             </View>
             
             <View style={styles.tutorialButtons}>
               <TouchableOpacity 
                 style={styles.tutorialSkipButton} 
                 onPress={skipTutorial}
               >
                 <Text style={styles.tutorialSkipText}>Skip Tutorial</Text>
               </TouchableOpacity>
               
               <TouchableOpacity 
                 style={styles.tutorialNextButton} 
                 onPress={nextTutorialStep}
               >
                 <Text style={styles.tutorialNextText}>
                   {tutorialStep === tutorialSteps.length - 1 ? 'Got It! 🚀' : 'Next 👉'}
                 </Text>
               </TouchableOpacity>
             </View>
           </Animated.View>
           
           {/* Animated Arrow */}
           {tutorialSteps[tutorialStep]?.target && (
             <Animated.View
               style={[
                 styles.tutorialArrow,
                 styles[`arrow${tutorialSteps[tutorialStep].arrowDirection}`],
                 styles[`arrowPosition${tutorialSteps[tutorialStep].target}`],
                 {
                   transform: [{ scale: arrowScale }],
                   opacity: arrowOpacity
                 }
               ]}
             >
               <Text style={styles.arrowText}>
                 {tutorialSteps[tutorialStep].arrowDirection === 'up' ? '⬆️' : '⬇️'}
               </Text>
             </Animated.View>
           )}
           
           {/* Drag Arrow Animation */}
           {tutorialSteps[tutorialStep]?.showDragArrow && (
             <Animated.View
               style={[
                 styles.dragArrow,
                 {
                   transform: [
                     { translateX: dragArrowX },
                     { translateY: dragArrowY },
                     { scale: pulseAnimation }
                   ],
                   opacity: dragArrowOpacity
                 }
               ]}
             >
               <View style={styles.dragArrowContainer}>
                 <Text style={styles.dragArrowEmoji}>👆</Text>
                 <View style={styles.dragArrowLine} />
                 <Text style={styles.dragArrowText}>Drag Here!</Text>
               </View>
             </Animated.View>
           )}
         </Animated.View>
       )}
       
       {/* Confetti Animation */}
       {showConfetti && (
         <View style={styles.confettiContainer}>
           {confettiParticles.map(particle => (
             <Animated.View
               key={particle.id}
               style={[
                 styles.confettiParticle,
                 {
                   backgroundColor: particle.color,
                   transform: [
                     { translateX: particle.x },
                     { translateY: particle.y },
                     { rotate: particle.rotation.interpolate({
                       inputRange: [0, 1],
                       outputRange: ['0deg', '360deg']
                     }) },
                     { scale: particle.scale }
                   ]
                 }
               ]}
             />
           ))}
           
           {/* Celebration Popup */}
           <Animated.View
             style={[
               styles.celebrationPopup,
               {
                 transform: [{ scale: celebrationScale }],
                 opacity: celebrationOpacity
               }
             ]}
           >
             <Text style={styles.celebrationText}>🎉</Text>
             <Text style={styles.celebrationTitle}>CONGRATULATIONS!</Text>
             <Text style={styles.celebrationSubtitle}>You're Amazing!</Text>
             <Text style={styles.celebrationText}>🎊</Text>
           </Animated.View>
         </View>
       )}
       
       {/* Dragged Block Overlay - Reanimated */}
       {draggedBlockIndex !== null && (
         <Animated.View
           style={[
             styles.draggedBlockOverlay,
             draggedBlockAnimatedStyle,
           ]}
           pointerEvents="none"
         >
           {renderBlockPattern(
             availableBlocks[draggedBlockIndex].pattern,
             availableBlocks[draggedBlockIndex].color,
             1.2
           )}
         </Animated.View>
       )}
     </GestureHandlerRootView>
   );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 50,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  score: {
    fontSize: 18,
    color: '#fff',
    marginTop: 5,
  },
  gameInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 10,
  },
  target: {
    fontSize: 16,
    color: '#FFD700',
    fontWeight: 'bold',
  },
  timer: {
    fontSize: 16,
    color: '#00FFFF',
    fontWeight: 'bold',
  },
  timerWarning: {
    color: '#FF6B6B',
  },
  gridContainer: {
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#00FFFF',
    backgroundColor: '#000',
    borderRadius: 20,
    padding: 20,
    margin: 15,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 25,
    elevation: 15,
  },
  gridRow: {
    flexDirection: 'row',
  },
  gridCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderWidth: 2,
    borderColor: '#00FFFF',
    backgroundColor: '#0a0a0a',
    margin: 1,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
    shadowOpacity: 0.9,
    elevation: 8,
    position: 'relative',
  },
  blocksContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  blocksTitle: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 15,
  },
  blocksRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  blockContainer: {
    alignItems: 'center',
  },
  blockTouchable: {
    padding: 10,
    borderRadius: 8,
  },
  blockPattern: {
    alignItems: 'center',
  },
  blockRow: {
    flexDirection: 'row',
  },
  blockCell: {
    margin: 1,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 3,
  },
  skipButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  skipButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  gameControlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  resetButton: {
    backgroundColor: '#FF8C00', // Orange color
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#FF8C00',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    shadowOpacity: 0.6,
    elevation: 5,
    flex: 0.45,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  exitButton: {
    backgroundColor: '#FFA500', // Orange-yellowish color for exit
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#FFA500',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    shadowOpacity: 0.6,
    elevation: 5,
    flex: 0.3,
  },
  exitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  topAdContainer: {
    alignItems: 'center',
    backgroundColor: '#111',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  bottomAdContainer: {
    alignItems: 'center',
    backgroundColor: '#111',
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: '#333',
    marginTop: 10,
  },
  gameOverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fireworksContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  firework1: {
    position: 'absolute',
    top: '10%',
    left: '10%',
    fontSize: 30,
    opacity: 0.8,
  },
  firework2: {
    position: 'absolute',
    top: '15%',
    right: '15%',
    fontSize: 35,
    opacity: 0.9,
  },
  firework3: {
    position: 'absolute',
    top: '25%',
    left: '20%',
    fontSize: 25,
    opacity: 0.7,
  },
  firework4: {
    position: 'absolute',
    top: '20%',
    right: '25%',
    fontSize: 40,
    opacity: 0.8,
  },
  firework5: {
    position: 'absolute',
    bottom: '20%',
    left: '15%',
    fontSize: 28,
    opacity: 0.9,
  },
  firework6: {
    position: 'absolute',
    bottom: '15%',
    right: '20%',
    fontSize: 32,
    opacity: 0.8,
  },
  gameOverModal: {
    backgroundColor: '#222',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00FFFF',
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 15,
    shadowOpacity: 0.8,
    elevation: 10,
  },
  winModal: {
    backgroundColor: '#1a1a2e',
    padding: 35,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 25,
    shadowOpacity: 1,
    elevation: 20,
    transform: [{ scale: 1.05 }],
    minWidth: '85%',
  },
  trophyContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  trophy: {
    fontSize: 60,
    marginBottom: 5,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
  },
  sparkles: {
    fontSize: 20,
    color: '#FFD700',
    textShadowColor: '#FFF',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  gameOverTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  winTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFD700',
    marginBottom: 10,
    textAlign: 'center',
    textShadowColor: '#FF6B6B',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 15,
    letterSpacing: 2,
    transform: [{ scaleY: 1.2 }],
  },
  winSubtitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4ECDC4',
    marginBottom: 15,
    textAlign: 'center',
    textShadowColor: '#FFF',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
  },
  gameOverMessage: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  finalScore: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 20,
  },
  winFinalScore: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FF6B6B',
    marginBottom: 25,
    textAlign: 'center',
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
    letterSpacing: 1,
  },
  gameOverButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 5,
  },
  playAgainButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 15,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    shadowOpacity: 0.8,
    elevation: 8,
    flex: 0.3,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  miniGameButton: {
    backgroundColor: '#4ECDC4',
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 15,
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    shadowOpacity: 0.8,
    elevation: 8,
    flex: 0.3,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  miniGameButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  playAgainButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    zIndex: 1000,
  },
  confettiParticle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  celebrationPopup: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    right: '10%',
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 20,
  },
  celebrationText: {
    fontSize: 40,
    marginVertical: 5,
  },
  celebrationTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    marginVertical: 10,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  celebrationSubtitle: {
    fontSize: 18,
    color: '#00FFFF',
    textAlign: 'center',
    fontWeight: '600',
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  highlightOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 215, 0, 0.03)',
    borderRadius: 1,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 215, 0, 0.2)',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 2,
    shadowOpacity: 0.1,
    elevation: 1,
  },
  blockHighlightOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 215, 0, 0.04)',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    pointerEvents: 'none',
  },
  // Tutorial Styles
  tutorialOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tutorialContent: {
    backgroundColor: 'rgba(20, 20, 20, 0.95)',
    borderRadius: 20,
    padding: 25,
    margin: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00FFFF',
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 15,
  },
  tutorialEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  tutorialTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  tutorialMessage: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  tutorialButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  tutorialSkipButton: {
    backgroundColor: '#666',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    flex: 0.4,
  },
  tutorialSkipText: {
    color: '#FFF',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  tutorialNextButton: {
    backgroundColor: '#00FFFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    flex: 0.55,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  tutorialNextText: {
    color: '#000',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  tutorialArrow: {
    position: 'absolute',
    zIndex: 1000,
  },
  arrowText: {
    fontSize: 30,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  // Arrow positions for different targets
  arrowPositionheader: {
    top: 120,
    alignSelf: 'center',
  },
  arrowPositionblocks: {
    bottom: 180,
    alignSelf: 'center',
  },
  arrowPositionselectedBlock: {
    bottom: 180,
    alignSelf: 'center',
  },
  arrowPositiongrid: {
    top: 200,
    alignSelf: 'center',
  },
  arrowPositionscore: {
    top: 120,
    left: 20,
  },
  arrowPositiontimer: {
    top: 120,
    right: 20,
  },
  arrowup: {
    // Additional styling for up arrows if needed
  },
  arrowdown: {
    // Additional styling for down arrows if needed
  },
  // Drag Arrow Styles
  dragArrow: {
    position: 'absolute',
    bottom: 200,
    left: '45%',
    zIndex: 1001,
  },
  dragArrowContainer: {
    alignItems: 'center',
  },
  dragArrowEmoji: {
    fontSize: 40,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
    marginBottom: 5,
  },
  dragArrowLine: {
    width: 3,
    height: 50,
    backgroundColor: '#FFD700',
    borderRadius: 2,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
    marginBottom: 5,
  },
  dragArrowText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  // Tutorial Progress Styles
  tutorialProgress: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 15,
  },
  progressText: {
    color: '#00FFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00FFFF',
    borderRadius: 3,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 3,
  },
  instructionsContainer: {
    backgroundColor: 'rgba(0, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#00FFFF',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 10,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  instructionsText: {
    color: '#00FFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  blocksInstructions: {
    color: '#00FFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
    opacity: 0.9,
  },
  draggedBlockOverlay: {
    position: 'absolute',
    zIndex: 1000,
    elevation: 10,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
    shadowOpacity: 0.8,
  },
});

export default GameScreen;