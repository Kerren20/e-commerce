import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Pressable } from 'react-native';
import { collection, onSnapshot, query, where, doc,} from 'firebase/firestore';
import { auth, db } from '../../service/FirebaseConfig';
import { router } from 'expo-router';
import moment from 'moment';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';

import Header from '../../components/Header'

export default function Chat() {

  const [chatList, setChatList] = useState([]);
  const currentUser = auth.currentUser;
  const isDark = useColorScheme() === 'dark';

 useEffect(() => {
  if (!currentUser?.uid) return;

  const allUnsubscribers = [];
  const chatItems = [];

  // Listen to ALL users
  const unsubUsers = onSnapshot(collection(db, 'users'), (userSnapshot) => {
    const users = userSnapshot.docs
      .map(doc => ({ uid: doc.id, ...doc.data() }))
      .filter(user => user.uid !== currentUser.uid); // exclude self

    users.forEach(user => {
      const chatroomId = [currentUser.uid, user.uid].sort().join('_');
      const chatDocRef = doc(db, 'conversations', chatroomId);

      const unsubChat = onSnapshot(chatDocRef, (chatDoc) => {
        const chatData = chatDoc.exists() ? chatDoc.data() : {};
        const lastMessage = chatData?.lastMessage || null;
        const unreadCount = chatData?.unread?.[currentUser.uid] || 0;

        const existingIndex = chatItems.findIndex(i => i.uid === user.uid);
        const updatedItem = {
          ...user,
          lastMessage,
          unreadCount,
        };

        if (existingIndex !== -1) {
          chatItems[existingIndex] = updatedItem;
        } else {
          chatItems.push(updatedItem);
        }

        // Sort and update
        const sorted = [...chatItems].sort((a, b) => {
          const aTime = a.lastMessage?.createdAt?.seconds || 0;
          const bTime = b.lastMessage?.createdAt?.seconds || 0;
          return bTime - aTime;
        });

        setChatList(sorted);
      });

      allUnsubscribers.push(unsubChat);
    });
  });

  allUnsubscribers.push(unsubUsers);

  return () => {
    allUnsubscribers.forEach(unsub => unsub && unsub());
  };
}, []);


  const startChat = (item) => {
    router.push({
      pathname: `/chatroom/${item.uid}`, // ✅ now it's a proper template string
      params: {
        otheruserid: item.uid,
        otherusername: item.username,
        avatar: item.profileImage,
      },
    });
  };

  const renderItem = ({ item }) => {
    const time = item?.lastMessage?.createdAt?.seconds
      ? moment(item.lastMessage.createdAt.seconds * 1000).fromNow()
      : '';
    return (
      <TouchableOpacity onPress={() => startChat(item)}>
        <View style={styles.chatItem}>
          <Image
            source={
              item?.profileImage
                ? { uri: item.profileImage }
                : require('../../assets/images/icon.png')
            }
            style={styles.avatar}
          />
          <View style={styles.chatContent}>
            <View style={styles.chatHeader}>
              <Text style={[styles.name, { color: isDark ? '#fff' : '#000' }]}>{item.username}</Text>
              <Text style={[styles.time, { color: isDark ? '#fff' : '#000' }]}>{time}</Text>
            </View>
            <View style={styles.chatFooter}>
              <Text style={[styles.lastMessage, { color: isDark ? '#fff' : '#000' }]} numberOfLines={1}>
                {item.lastMessage?.text || 'Say hello 👋'}
              </Text>
              {item.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{item.unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };


  return (
    <View style={{flex:1}}>
     <Header/>
     <FlatList
      data={chatList}
      renderItem={renderItem}
      keyExtractor={(item) => item.uid}
      showsVerticalScrollIndicator={false}
    />
    <Pressable onPress={() => router.push('/chatroom/ai-chatroom')} style={styles.fab}>
        <Ionicons name="bulb-sharp" size={24} color="#fff" />
    </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
   chatItem: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderColor: '#ccc',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  chatContent: {
    flex: 1,
    justifyContent: 'center',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
  chatFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  lastMessage: {
    color: '#777',
    flex: 1,
    marginRight: 10,
  },
  unreadBadge: {
    backgroundColor: 'tomato',
    borderRadius: 12,
    minWidth: 24,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'blue',
    borderRadius: 25,
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    zIndex: 1,
  },

})