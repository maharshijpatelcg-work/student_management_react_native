import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AsyncStorageScreen() {
  const [name, setName] = useState('');
  const [savedName, setSavedName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadSavedName = async () => {
      try {
        const value = await AsyncStorage.getItem('username');

        if (isMounted && value !== null) {
          setSavedName(value);
        }
      } catch (error) {
        console.error('Error loading saved name:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadSavedName();

    return () => {
      isMounted = false;
    };
  }, []);

  const saveData = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }

    try {
      setIsSaving(true);

      await AsyncStorage.setItem('username', trimmedName);
      setSavedName(trimmedName);
      setName('');

      Alert.alert('Success', 'Your name has been saved.');
    } catch (error) {
      console.error('Error saving data:', error);
      Alert.alert('Error', 'Unable to save your name.');
    } finally {
      setIsSaving(false);
    }
  };

  const removeData = async () => {
    try {
      await AsyncStorage.removeItem('username');
      setSavedName('');

      Alert.alert('Success', 'Saved data has been removed.');
    } catch (error) {
      console.error('Error removing data:', error);
      Alert.alert('Error', 'Unable to delete saved data.');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.eyebrow}>STORAGE MANAGEMENT</Text>

      <Text style={styles.title}>Local Storage</Text>

      <Text style={styles.subtitle}>
        Manage and test locally stored application data.
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Save your information</Text>

        <Text style={styles.label}>Your name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor="#71717A"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        <Pressable
          style={[styles.primaryButton, isSaving && styles.disabledButton]}
          onPress={saveData}
          disabled={isSaving}
        >
          <Text style={styles.primaryButtonText}>
            {isSaving ? 'Saving...' : 'Save information'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Stored information</Text>

        <Text style={styles.label}>Username</Text>

        <Text style={styles.savedName}>
          {isLoading
            ? 'Loading...'
            : savedName || 'No saved information'}
        </Text>

        <Pressable
          style={[
            styles.deleteButton,
            (!savedName || isLoading) && styles.disabledButton,
          ]}
          onPress={removeData}
          disabled={!savedName || isLoading}
        >
          <Text style={styles.deleteButtonText}>Delete information</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090F',
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  eyebrow: {
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 12,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: '#A1A1AA',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#151521',
    borderColor: '#29293A',
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
  },
  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 22,
  },
  label: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#101018',
    borderColor: '#38384D',
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    color: '#F8FAFC',
    fontSize: 15,
    marginBottom: 18,
  },
  primaryButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  savedName: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 20,
  },
  deleteButton: {
    borderColor: '#EF4444',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.45,
  },
});