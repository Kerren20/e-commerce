import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import CustomHeader from '../../components/CustomHeader';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../../service/FirebaseConfig';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';

export default function Detail() {
  const { description, price, image, title, id, ownerid } = useLocalSearchParams();
  const isDark = useColorScheme() === 'dark';

  const [averageRating, setAverageRating] = useState(null);
  const [reviewCount, setReviewCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  const handleContactSeller = () => {
    alert('Feature coming soon: Contact the seller!');
  };

  const handleRateReview = () => {
    router.push(`/review/${id}`);
  };

  const handleOrder = async () => {
    if (!user) {
      alert('You must be logged in to place an order.');
      return;
    }

    // Always sanitize sellerId
    const safeSellerId = ownerid && ownerid.trim() ? ownerid : 'unknown';

    try {
      const orderRef = collection(db, 'orders');
      await addDoc(orderRef, {
        buyerId: user.uid,
        userName: user.email || 'Anonymous',
        productId: id,
        title,
        price,
        image,
        timestamp: serverTimestamp(),
        status: 'pending',
        sellerId: safeSellerId, // ✅ guaranteed not undefined
      });
      alert('Order placed successfully!');
    } catch (error) {
      console.error('Order error:', error);
      alert('Failed to place order.');
    }
  };


  useEffect(() => {
    const fetchReviews = async () => {
      if (!id) return;

      try {
        const reviewsRef = collection(db, 'posts', id, 'reviews');
        const snapshot = await getDocs(reviewsRef);
        const ratings = snapshot.docs.map(doc => doc.data().rating || 0);
        const avg = ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
          : 0;
        setAverageRating(avg.toFixed(1));
        setReviewCount(ratings.length);
      } catch (error) {
        console.error('Error fetching reviews:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#121212' : '#fff' }]}>
      <CustomHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />

        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>{title}</Text>

        <Text style={[styles.price, { color: isDark ? '#90ee90' : 'green' }]}>{price}</Text>

        {loading ? (
          <ActivityIndicator color="#999" style={{ marginVertical: 10 }} />
        ) : (
          <View style={styles.ratingsRow}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Ionicons
                key={i}
                name={
                  averageRating >= i + 1
                    ? 'star'
                    : averageRating >= i + 0.5
                    ? 'star-half'
                    : 'star-outline'
                }
                size={18}
                color="#ffd700"
              />
            ))}
            <Text style={{ marginLeft: 8, color: isDark ? '#aaa' : '#444' }}>
              {averageRating} ({reviewCount} reviews)
            </Text>
          </View>
        )}

        <Text style={[styles.description, { color: isDark ? '#ccc' : '#333' }]}>
          {description}
        </Text>

        <TouchableOpacity style={styles.button} onPress={handleContactSeller}>
          <Text style={styles.buttonText}>Contact Seller</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: isDark ? '#1e90ff' : '#007aff' },
          ]}
          onPress={handleOrder}
        >
          <Text style={styles.buttonText}>Order</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={handleRateReview}>
          <Text style={styles.secondaryButtonText}>Rate & Review</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, alignItems: 'center' },
  image: { width: '100%', height: 300, borderRadius: 12, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  price: { fontSize: 20, fontWeight: '600', marginBottom: 10 },
  ratingsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  description: { fontSize: 16, lineHeight: 22, textAlign: 'justify', paddingHorizontal: 10, marginBottom: 30 },
  button: { backgroundColor: '#ff69b4', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 30, alignSelf: 'stretch', marginTop: 10 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '600', fontSize: 16 },
  secondaryButton: { backgroundColor: '#eee', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 30, alignSelf: 'stretch', marginTop: 12 },
  secondaryButtonText: { textAlign: 'center', fontWeight: '600', fontSize: 16, color: '#555' },
});
