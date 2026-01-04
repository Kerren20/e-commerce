import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { auth, db } from '../service/FirebaseConfig';
import { doc, getDoc, updateDoc, setDoc, onSnapshot } from 'firebase/firestore';
import React,{useState,useEffect} from 'react';



const Header = () => {

  const navigation = useNavigation();
  const user = auth.currentUser;
  const [userData, setUserData] = useState('');
 
  useEffect(() => {
    if (!user?.uid) return;

    const userDocRef = doc(db, 'users', user.uid);

    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setUserData(docSnap.data());
      } else {
        console.log('No such document!');
      }
    });

    // Clean up the listener on unmount
    return () => unsubscribe();
  }, [user?.uid]);
  return (
    <View style={styles.headerContainer}>
      {/* Back button */}
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.backSection}>
        <Ionicons name="menu-outline" size={24} color="black" />
        <Text style={styles.backText}>Menu</Text>
      </TouchableOpacity>

      {/* Name and Avatar */}
      <TouchableOpacity onPress={()=>navigation.navigate('profile')} style={styles.profileSection}> 
        <Text style={styles.nameText}>{userData?.username ? userData?.username : 'No Name'}</Text>

        <Image
          source={
            userData?.profileImage?
            { uri: userData?.profileImage }:
            require('../assets/images/icon.png')
          }
          style={styles.avatar}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 10,
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
    color: '#fff',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nameText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
    color: '#fff',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
});

export default Header;