import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import React, { useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../service/FirebaseConfig';
import {
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import CustomHeader from '../../components/CustomHeader';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function Review() {
  const { id } = useLocalSearchParams(); // item ID from URL
  const isDark = useColorScheme() === 'dark';

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!rating || !comment.trim()) {
      Alert.alert('Please provide both rating and comment.');
      return;
    }

    try {
      setLoading(true);
      await addDoc(collection(db, 'posts', id, 'reviews'), {
        rating,
        comment,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Review submitted!');
      router.back();
    } catch (error) {
      console.error('Error submitting review:', error);
      Alert.alert('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#121212' : '#fff' }]}>
      <CustomHeader title="Write a Review" />

      <View style={styles.content}>
        <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>Your Rating</Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((i) => (
            <TouchableOpacity key={i} onPress={() => setRating(i)}>
              <Ionicons
                name={i <= rating ? 'star' : 'star-outline'}
                size={30}
                color="#ffd700"
              />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>Your Comment</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: isDark ? '#333' : '#f5f5f5',
              color: isDark ? '#fff' : '#000',
            },
          ]}
          placeholder="Write your review here..."
          placeholderTextColor={isDark ? '#888' : '#aaa'}
          multiline
          numberOfLines={4}
          value={comment}
          onChangeText={setComment}
        />

        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Submitting...' : 'Submit Review'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#ff69b4',
    paddingVertical: 14,
    borderRadius: 30,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
});
