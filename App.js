import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
  Vibration,
  Alert,
  SafeAreaView
} from 'react-native';

const HoldUpApp = () => {
  const [showIntervention, setShowIntervention] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [showHoldPrompt, setShowHoldPrompt] = useState(false);
  const [currentFact, setCurrentFact] = useState('');
  
  const holdProgress = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  
  const timeFacts = [
    'Average TikTok session: 55 minutes',
    'Average Instagram session: 28 minutes',
    'Average YouTube session: 40 minutes',
    'People check phones 96 times daily',
    'Average screen time: 7 hours daily'
  ];

  const startIntervention = () => {
    setShowIntervention(true);
    setCountdown(3);
    setShowHoldPrompt(false);
    
    // Start countdown
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setShowHoldPrompt(true);
          setCurrentFact(timeFacts[Math.floor(Math.random() * timeFacts.length)]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => showHoldPrompt,
    onMoveShouldSetPanResponder: () => false,
    
    onPanResponderGrant: () => {
      Vibration.vibrate(50);
      Animated.parallel([
        Animated.timing(holdProgress, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1.1,
          useNativeDriver: true,
        })
      ]).start(({ finished }) => {
        if (finished) {
          Alert.alert('Success!', 'You can now open the app');
          setShowIntervention(false);
        }
      });
    },
    
    onPanResponderRelease: () => {
      Animated.parallel([
        Animated.timing(holdProgress, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
        })
      ]).start();
      
      setTimeout(() => {
        Alert.alert('Cancelled', 'App opening cancelled');
        setShowIntervention(false);
      }, 300);
    }
  });

  if (showIntervention) {
    if (!showHoldPrompt) {
      return (
        <View style={styles.interventionContainer}>
          <View style={styles.countdownContainer}>
            <Text style={styles.countdownText}>{countdown}</Text>
            <Text style={styles.appName}>Opening Instagram</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.interventionContainer}>
        <View style={styles.factContainer}>
          <Text style={styles.factText}>{currentFact}</Text>
        </View>
        
        <Animated.View 
          style={[
            styles.holdButton,
            { transform: [{ scale: scaleAnim }] }
          ]}
          {...panResponder.panHandlers}
        >
          <Animated.View 
            style={[
              styles.progressRing,
              {
                borderColor: holdProgress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['#666', '#00ff88']
                })
              }
            ]}
          />
          <Text style={styles.holdText}>Hold to Continue</Text>
        </Animated.View>
        
        <Text style={styles.releaseText}>
          Release to close Instagram
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>HoldUp</Text>
        <Text style={styles.subtitle}>
          Three extra seconds before you lose the next 30 minutes
        </Text>
      </View>

      <View style={styles.content}>
        <TouchableOpacity 
          style={styles.testButton}
          onPress={startIntervention}
        >
          <Text style={styles.testButtonText}>Test Intervention</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>💡 How it works</Text>
          <Text style={styles.infoText}>
            When you open a protected app, HoldUp shows a 3-second countdown 
            followed by a time fact. Hold the button to continue or release to close.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 22,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  testButton: {
    backgroundColor: '#00ff88',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30,
  },
  testButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  infoCard: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 12,
  },
  infoTitle: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
  },
  interventionContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  countdownContainer: {
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 72,
    color: '#fff',
    fontWeight: 'bold',
  },
  appName: {
    fontSize: 18,
    color: '#ccc',
    marginTop: 10,
  },
  factContainer: {
    marginBottom: 60,
    paddingHorizontal: 20,
  },
  factText: {
    fontSize: 20,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 28,
  },
  holdButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  progressRing: {
    position: 'absolute',
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 4,
    borderColor: '#666',
  },
  holdText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  releaseText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default HoldUpApp;