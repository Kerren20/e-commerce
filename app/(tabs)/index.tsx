import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons, MaterialIcons, Entypo } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { router } from 'expo-router';

const screenWidth = Dimensions.get('window').width;

const categories = [
  { id: 'clothing', name: 'Clothing', image: require('../../assets/images/clothes.jpg') },
  { id: 'electronics', name: 'Electronics', image: require('../../assets/images/electronics.jpg') },
  { id: 'books', name: 'Books', image: require('../../assets/images/books.jpg') },
  { id: 'home', name: 'Home', image: require('../../assets/images/home.jpg') },
  { id: 'beauty', name: 'Beauty', image: require('../../assets/images/beauty.jpg') },
];

export default function HomeScreen() {
  const isDark = useColorScheme() === 'dark';
  const greeting = getGreeting();

  const [searchText, setSearchText] = useState('');

  // Filter categories based on search input
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const RenderCategory = ({ item }: { item: { id: string; name: string; image: any } }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: isDark ? '#1e1e1e' : '#f0f0f0' }]}
      onPress={() => router.push(`/collection/${item.id}`)}
    >
      <Image source={item.image} style={styles.image} />
      <Text style={[styles.name, { color: isDark ? '#fff' : '#000' }]}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000' : '#fff' }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{greeting}, Welcome to ShopEase</Text>
          <Text style={styles.motto}>Your one-stop shop for everything!</Text>
        </View>
        <Ionicons name="notifications-outline" size={26} color="#007AFF" />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          placeholder="Search for products"
          placeholderTextColor="#888"
          style={[styles.searchInput, { color: isDark ? '#fff' : '#000' }]}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* Promotional Banner */}
        <View style={styles.banner}>
          <Text style={styles.bannerText}>🎉 Big Discounts Available Now!</Text>
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>Categories</Text>
        {filteredCategories.length > 0 ? (
          <FlatList
            data={filteredCategories}
            renderItem={RenderCategory}
            keyExtractor={(item) => item.id}
            numColumns={2}
            scrollEnabled={false}
            contentContainerStyle={styles.list}
          />
        ) : (
          <Text style={{ textAlign: 'center', color: '#999' }}>No categories found</Text>
        )}

        {/* Featured */}
        <Text style={styles.sectionTitle}>Featured Products</Text>
        <View style={styles.productBox}>
          <Entypo name="box" size={50} color="#aaa" />
          <Text style={styles.productName}>No products yet</Text>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.navBar}>
        <TouchableOpacity>
          <Ionicons name="home" size={24} color="#007AFF" />
        </TouchableOpacity>
        <TouchableOpacity>
          <MaterialIcons name="category" size={24} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="cart-outline" size={24} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="person-outline" size={24} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    backgroundColor: '#F9FAFB',
  },
  title: { fontSize: 24, fontWeight: 'bold', fontStyle: 'italic', color: '#222' },
  motto: { fontSize: 14, fontStyle: 'italic', color: '#666' },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f1f1',
    marginHorizontal: 20,
    borderRadius: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    marginTop: 10,
    height: 40,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16 },
  content: { paddingHorizontal: 20, paddingTop: 10 },
  banner: {
    backgroundColor: '#ffefc2',
    padding: 14,
    borderRadius: 10,
    marginVertical: 10,
    alignItems: 'center',
  },
  bannerText: { fontSize: 15, fontWeight: '600', color: '#aa6700' },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginTop: 20, marginBottom: 10, color: '#333' },
  list: { paddingBottom: 10 },
  card: {
    width: screenWidth / 2 - 30,
    borderRadius: 10,
    padding: 10,
    margin: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: { width: '100%', height: 120, borderRadius: 10, marginBottom: 8 },
  name: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  productBox: {
    backgroundColor: '#f9f9f9',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productName: { fontSize: 16, color: '#999', marginTop: 10 },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    backgroundColor: '#fff',
  },
});
