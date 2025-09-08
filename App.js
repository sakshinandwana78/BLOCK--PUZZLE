import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
// import mobileAds from 'react-native-google-mobile-ads';

// Import screens
import HomeScreen from './screens/HomeScreen';
import GameScreen from './screens/GameScreen';
import GameScreenTest from './screens/GameScreenTest';
import MiniGameScreen from './screens/MiniGameScreen';


const Stack = createStackNavigator();

export default function App() {
  useEffect(() => {
    // Initialize AdMob - Temporarily disabled for Expo compatibility
    // mobileAds()
    //   .initialize()
    //   .then(adapterStatuses => {
    //     console.log('AdMob initialized successfully:', adapterStatuses);
    //   })
    //   .catch(error => {
    //     console.error('AdMob initialization failed:', error);
    //   });
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            title: 'Block Puzzle',
          }}
        />
        <Stack.Screen 
          name="Game" 
          component={GameScreen}
          options={{
            title: 'Block Puzzle Game',
          }}
        />
        <Stack.Screen 
          name="MiniGame" 
          component={MiniGameScreen}
          options={{
            title: 'Mini Game',
          }}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}
