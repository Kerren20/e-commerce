import {
  StyleSheet, Text, View, FlatList, Image, Dimensions, TouchableOpacity,
} from 'react-native';
import React from 'react';
import CustomHeader from '../../components/CustomHeader';
import { router } from 'expo-router';
import { useColorScheme } from '@/hooks/useColorScheme';

const screenWidth = Dimensions.get('window').width;

const categories = [
  { id: 'clothing', name: 'Clothing', image: require('../../assets/images/clothes.jpg') },
  { id: 'electronics', name: 'Electronics', image:  require('../../assets/images/electronics.jpg') },
  { id: 'books', name: 'Books', image:  require('../../assets/images/books.jpg') },
  { id: 'home', name: 'Home', image:  require('../../assets/images/home.jpg') },
  { id: 'beauty', name: 'Beauty', image: require('../../assets/images/beauty.jpg') },
];

export default function Store() {
  const isDark = useColorScheme() === 'dark';

  const RenderCategory = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: isDark ? '#1e1e1e' : '#f0f0f0' }]}
      onPress={() => router.push(`/collection/${item.id}`)}
    >
      <Image source={item.image} style={styles.image} />
      <Text style={[styles.name, { color: isDark ? '#fff' : '#000' }]}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? '#121212' : '#fff' }}>
      <CustomHeader />
      <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>Shop by Category</Text>

      <FlatList
        data={categories}
        renderItem={RenderCategory}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 10,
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
    height: 120,
    borderRadius: 10,
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
