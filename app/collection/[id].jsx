import { View, Text, FlatList, Image, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../service/FirebaseConfig';
import { useColorScheme } from '@/hooks/useColorScheme';
import CustomHeader from '../../components/CustomHeader';

const screenWidth = Dimensions.get('window').width;

export default function CategoryCollection() {
  const { id } = useLocalSearchParams(); // category id
  const isDark = useColorScheme() === 'dark';
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fetchCategoryItems = async () => {
      const querySnapshot = await getDocs(collection(db, 'posts'));
      const all = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Normalize category for matching
      const filtered = all.filter(item => item.category?.toLowerCase() === id?.toLowerCase());
      setItems(filtered);
    };

    fetchCategoryItems();
  }, [id]);

  const handlePress = (item) => {
    router.push({
      pathname: `/shop/${item.id}`,
      params: {
        title: item.title,
        price: item.price,
        image: item.itemPicture || 'https://via.placeholder.com/150',
        description: item.description,
        id: item.id,
        ownerid: item.ownerid || '', // ✅ Always send something (empty string if missing)
      },
    });
  };

  const RenderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => handlePress(item)}
      style={[styles.card, { backgroundColor: isDark ? '#1e1e1e' : '#f0f0f0' }]}
    >
      <Image source={{ uri: item.itemPicture || 'https://via.placeholder.com/150' }} style={styles.image} />
      <Text style={[styles.name, { color: isDark ? '#fff' : '#000' }]}>{item.title || 'No title'}</Text>
      <Text style={[styles.price, { color: isDark ? '#90ee90' : 'green' }]}>{item.price || 'N/A'}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? '#121212' : '#fff' }}>
      <CustomHeader />
      <Text style={[styles.header, { color: isDark ? '#fff' : '#000' }]}>
        {id?.toUpperCase()} ITEMS
      </Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={RenderItem}
        numColumns={2}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 12,
    textAlign: 'center',
  },
  list: {
    paddingHorizontal: 10,
  },
  card: {
    width: screenWidth / 2 - 20,
    borderRadius: 10,
    padding: 10,
    margin: 5,
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 130,
    borderRadius: 10,
    marginBottom: 8,
    resizeMode: 'cover',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  price: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 5,
  },
});
