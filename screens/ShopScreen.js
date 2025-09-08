import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Animated,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const SHOP_ITEMS = [
  {
    id: 1,
    name: 'Rainbow Theme',
    description: 'Colorful rainbow blocks',
    price: 100,
    color: '#FF6B9D',
  },
  {
    id: 2,
    name: 'Ocean Theme',
    description: 'Cool blue ocean vibes',
    price: 150,
    color: '#4ECDC4',
  },
  {
    id: 3,
    name: 'Fire Theme',
    description: 'Hot red and orange blocks',
    price: 200,
    color: '#FF4757',
  },
  {
    id: 4,
    name: 'Extra Lives',
    description: 'Continue playing after game over',
    price: 50,
    color: '#2ED573',
  },
  {
    id: 5,
    name: 'Score Multiplier',
    description: 'Double your points for 5 games',
    price: 300,
    color: '#A55EEA',
  },
  {
    id: 6,
    name: 'Block Preview',
    description: 'See where blocks will land',
    price: 250,
    color: '#FFA502',
  },
];

export default function ShopScreen({ navigation }) {
  const [coins, setCoins] = useState(500); // Demo coins
  const [purchasedItems, setPurchasedItems] = useState(new Set());
  const [animatedValues] = useState(
    SHOP_ITEMS.reduce((acc, item) => {
      acc[item.id] = new Animated.Value(1);
      return acc;
    }, {})
  );

  const handlePurchase = (item) => {
    if (purchasedItems.has(item.id)) {
      Alert.alert('Already Owned', 'You already own this item!');
      return;
    }
    
    if (coins >= item.price) {
      // Animate button press
      Animated.sequence([
        Animated.timing(animatedValues[item.id], {
          toValue: 0.9,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValues[item.id], {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
      
      setCoins(prev => prev - item.price);
      setPurchasedItems(prev => new Set([...prev, item.id]));
      Alert.alert('Purchase Successful!', `You now own ${item.name}!`);
    } else {
      Alert.alert('Insufficient Coins', 'You need more coins to purchase this item!');
    }
  };

  const handleEarnCoins = (amount, type) => {
    setCoins(prev => prev + amount);
    Alert.alert('Coins Earned!', `You earned ${amount} coins from ${type}!`);
  };

  const renderShopItem = (item) => {
    const isOwned = purchasedItems.has(item.id);
    const canAfford = coins >= item.price;
    
    return (
      <Animated.View
        key={item.id}
        style={[
          styles.shopItem,
          {
            transform: [{ scale: animatedValues[item.id] }],
            opacity: isOwned ? 0.7 : 1,
          }
        ]}
      >
        <LinearGradient
          colors={isOwned ? ['#2a2a2a', '#1a1a1a'] : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
          style={styles.itemGradient}
        >
          <View style={styles.itemHeader}>
            <View style={[styles.itemIcon, { backgroundColor: item.color }]}>
              <Text style={styles.itemEmoji}>
                {item.id <= 3 ? '🎨' : item.id <= 4 ? '❤️' : item.id <= 5 ? '⭐' : '👁️'}
              </Text>
            </View>
            {isOwned && (
              <View style={styles.ownedBadge}>
                <Text style={styles.ownedText}>✓ OWNED</Text>
              </View>
            )}
          </View>
          
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemDescription}>{item.description}</Text>
            <View style={styles.priceContainer}>
              <Text style={[styles.priceText, { color: canAfford ? '#FFD700' : '#FF6B6B' }]}>
                {item.price} 🪙
              </Text>
            </View>
          </View>
          
          <TouchableOpacity
            style={styles.buyButton}
            onPress={() => handlePurchase(item)}
            disabled={isOwned}
          >
            <LinearGradient
              colors={isOwned ? ['#666666', '#444444'] : canAfford ? [item.color, `${item.color}CC`] : ['#FF6B6B', '#FF4757']}
              style={styles.buyButtonGradient}
            >
              <Text style={styles.buyButtonText}>
                {isOwned ? 'OWNED' : canAfford ? 'BUY' : 'NEED MORE'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>
    );
  };

  return (
    <LinearGradient
      colors={['#0f0f23', '#16213e', '#1a1a2e']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0f0f23" />
      
      {/* Enhanced Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <LinearGradient
            colors={['#FF6B6B', '#FF8E53']}
            style={styles.backButtonGradient}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <Text style={styles.title}>🛒 SHOP</Text>
        
        <LinearGradient
          colors={['#FFD700', '#FFA500']}
          style={styles.coinsContainer}
        >
          <Text style={styles.coinsText}>{coins.toLocaleString()} 🪙</Text>
        </LinearGradient>
      </View>

      {/* Shop Items */}
      <ScrollView style={styles.shopContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>✨ Themes & Power-ups</Text>
        {SHOP_ITEMS.map(renderShopItem)}
        
        {/* Coming Soon Section */}
        <LinearGradient
          colors={['rgba(138, 43, 226, 0.1)', 'rgba(75, 0, 130, 0.1)']}
          style={styles.comingSoonContainer}
        >
          <Text style={styles.comingSoonTitle}>🚀 COMING SOON</Text>
          <Text style={styles.comingSoonText}>🎯 Daily Challenges</Text>
          <Text style={styles.comingSoonText}>🎃 Seasonal Events</Text>
          <Text style={styles.comingSoonText}>🔷 Special Block Shapes</Text>
          <Text style={styles.comingSoonText}>🏆 Global Leaderboards</Text>
          <Text style={styles.comingSoonText}>👥 Multiplayer Mode</Text>
        </LinearGradient>
      </ScrollView>

      {/* Enhanced Earn Coins Section */}
      <LinearGradient
        colors={['rgba(255, 215, 0, 0.15)', 'rgba(255, 165, 0, 0.1)']}
        style={styles.earnCoinsContainer}
      >
        <Text style={styles.earnCoinsTitle}>💰 Need more coins?</Text>
        <View style={styles.earnCoinsButtons}>
          <TouchableOpacity 
            style={styles.earnButton}
            onPress={() => handleEarnCoins(50, 'watching an ad')}
          >
            <LinearGradient
              colors={['#FFD700', '#FFA500']}
              style={styles.earnButtonGradient}
            >
              <Text style={styles.earnButtonText}>📺 Watch Ad (+50 🪙)</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.earnButton}
            onPress={() => handleEarnCoins(100, 'daily bonus')}
          >
            <LinearGradient
              colors={['#4ECDC4', '#44A08D']}
              style={styles.earnButtonGradient}
            >
              <Text style={styles.earnButtonText}>🎁 Daily Bonus</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  backButton: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  backButtonGradient: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: '#000000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  coinsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  coinsText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  shopContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  shopItem: {
    borderRadius: 20,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  itemGradient: {
    padding: 20,
    borderRadius: 20,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  itemIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  itemEmoji: {
    fontSize: 24,
  },
  ownedBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  ownedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemInfo: {
    marginBottom: 15,
  },
  itemName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  itemDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 12,
    lineHeight: 20,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  buyButton: {
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buyButtonGradient: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 15,
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  comingSoonContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 20,
    marginVertical: 20,
    borderWidth: 2,
    borderColor: '#666666',
    borderStyle: 'dashed',
  },
  comingSoonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 15,
  },
  comingSoonText: {
    fontSize: 16,
    color: '#CCCCCC',
    marginBottom: 5,
    paddingLeft: 10,
  },
  earnCoinsContainer: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    padding: 20,
    borderTopWidth: 2,
    borderTopColor: '#FFD700',
  },
  earnCoinsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 15,
  },
  earnCoinsButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  earnButton: {
    flex: 1,
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  earnButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 15,
  },
  earnButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});