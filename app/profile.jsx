import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomHeader from '../components/CustomHeader';
import { auth, db } from '../service/FirebaseConfig';
import { doc, onSnapshot, collection, query, where, onSnapshot as onQuerySnapshot } from 'firebase/firestore';

export default function ProfileScreen() {
  const [userData, setUserData] = useState(null);
  const [itemsSold, setItemsSold] = useState(0);
  const [itemsBought, setItemsBought] = useState(0);

  const userId = auth.currentUser?.uid;

  // Realtime user data
  useEffect(() => {
    if (!userId) return;

    const unsubscribeUser = onSnapshot(doc(db, 'users', userId), (docSnapshot) => {
      if (docSnapshot.exists()) {
        setUserData(docSnapshot.data());
      }
    });

    // Realtime orders where the user is the buyer
    const boughtQuery = query(collection(db, 'orders'), where('buyerId', '==', userId));
    const unsubscribeBought = onQuerySnapshot(boughtQuery, (querySnapshot) => {
      setItemsBought(querySnapshot.size);
    });

    // Realtime orders where the user is the seller
    const soldQuery = query(collection(db, 'orders'), where('sellerId', '==', userId));
    const unsubscribeSold = onQuerySnapshot(soldQuery, (querySnapshot) => {
      setItemsSold(querySnapshot.size);
    });

    return () => {
      unsubscribeUser();
      unsubscribeBought();
      unsubscribeSold();
    };
  }, [userId]);

  if (!userData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CustomHeader />

      <ScrollView style={styles.container}>
        {/* Profile Info */}
        <View style={styles.profileCard}>
          <Image source={{ uri: userData.profilePicture }} style={styles.profileImage} />
          <Text style={styles.userName}>{userData.username}</Text>
          <Text style={styles.userEmail}>{userData.email}</Text>
          <TouchableOpacity style={styles.editBtn}>
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{itemsSold}</Text>
            <Text style={styles.statLabel}>Items Sold</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{itemsBought}</Text>
            <Text style={styles.statLabel}>Items Bought</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuList}>
          <MenuItem icon="cart-outline" label="My Orders" />
          <MenuItem icon="pricetag" label="My Listings" />
          <MenuItem icon="cloud-upload-outline" label="Upload Item" />
          <MenuItem icon="settings-outline" label="Settings" />
          <MenuItem icon="log-out-outline" label="Log Out" />
        </View>
      </ScrollView>
    </View>
  );
}

function MenuItem({ icon, label }) {
  return (
    <TouchableOpacity style={styles.menuItem}>
      <Ionicons name={icon} size={24} color="#007AFF" />
      <Text style={styles.menuText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 60,
    marginBottom: 10,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  userEmail: {
    fontSize: 14,
    color: '#6b7280',
  },
  editBtn: {
    marginTop: 10,
    backgroundColor: '#10b981',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 20,
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  menuList: {
    marginTop: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomColor: '#e5e7eb',
    borderBottomWidth: 1,
  },
  menuText: {
    marginLeft: 15,
    fontSize: 16,
    fontWeight: '500',
  },
});
