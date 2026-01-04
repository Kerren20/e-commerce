import { StyleSheet, Text, View, Image, Touchable, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { auth, db } from '../service/FirebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { router } from 'expo-router';

export default function CustomHeader() {
  const [userData, setUserData] = useState({
    username: '',
    profilePicture: '',
  });

  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUserData({
              username: data.username || 'User',
              profilePicture: data.profilePicture || '',
            });
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      }
    };

    fetchUserData();
  }, []);

  return (
    <View style={styles.container}>
      <View style={{ flex: 1,flexDirection:"row", alignItems: 'center',gap: 10 }}>
        <Text style={styles.greeting}>Hello,</Text>
        <Text style={styles.username}>{userData.username}</Text>
      </View>
      {userData.profilePicture ? (

       <TouchableOpacity onPress={() => router.push('/profile')} style={{ width: 40, height: 40 }}>
        <Image
          source={{ uri: userData.profilePicture }}
          style={styles.profilePic}
        />
       </TouchableOpacity>
      ) : (
        <View style={styles.profilePic} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 40,
    paddingBottom: 10,
    paddingHorizontal: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#007AFF',
  },
  greeting: {
    color: '#fff',
    fontSize: 16,
  },
  username: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  profilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
});
