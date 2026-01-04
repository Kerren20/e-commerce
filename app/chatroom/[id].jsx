import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { auth, db } from '../../service/FirebaseConfig';
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  getDoc,
  getDocs,
  limit
} from 'firebase/firestore';
import { useLocalSearchParams } from 'expo-router';
import Header from "../../components/Header"
import { Ionicons } from '@expo/vector-icons';
import MessageOptionsModal from '../../components/MessageOptionsModal';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function Chatroom() {
  const { otheruserid, otherusername, avatar } = useLocalSearchParams();
  const currentUser = auth.currentUser;
  const currentUserId = currentUser.uid;
  const chatroomId = [currentUserId, otheruserid].sort().join('_');
  const isDark = useColorScheme() === 'dark';

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const flatListRef = useRef();

  const handleLongPress = (message) => {
    setSelectedMessage(message);
    setModalVisible(true);
  };

  const handleDelete = async () => {
    if (!selectedMessage) return;

    try {
      const messageRef = doc(
        db,
        'conversations',
        chatroomId,
        'messages',
        selectedMessage.id
      );

      await deleteDoc(messageRef);

      const conversationRef = doc(db, 'conversations', chatroomId);
      const conversationSnap = await getDoc(conversationRef);

      const currentLastMessage = conversationSnap.data()?.lastMessage;

      if (currentLastMessage?.text === selectedMessage.text) {
        const msgCollectionRef = collection(db, 'conversations', chatroomId, 'messages');
        const q = query(msgCollectionRef, orderBy('createdAt', 'desc'), limit(1));
        const querySnapshot = await getDocs(q);

        const newLastMessage = querySnapshot.docs[0]?.data();

        if (newLastMessage) {
          await updateDoc(conversationRef, {
            lastMessage: {
              text: newLastMessage.text,
              createdAt: newLastMessage.createdAt,
            },
          });
        } else {
          await updateDoc(conversationRef, {
            lastMessage: {},
          });
        }
      }

      setModalVisible(false);
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  useEffect(() => {
    const msgRef = collection(db, 'conversations', chatroomId, 'messages');
    const q = query(msgRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          text: data.text,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          sender: data.user,
        };
      });
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, []);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const message = {
      text: input,
      createdAt: serverTimestamp(),
      user: {
        _id: currentUserId,
        name: currentUser.displayName || 'You',
        avatar: currentUser.photoURL || '',
      },
    };

    await addDoc(collection(db, 'conversations', chatroomId, 'messages'), message);

    await setDoc(doc(db, 'conversations', chatroomId), {
      participants: [currentUserId, otheruserid],
      lastMessage: {
        text: input,
        createdAt: serverTimestamp(),
      },
    }, { merge: true });

    await addDoc(collection(db, 'users', otheruserid, 'notifications'), {
      type: 'message',
      content: `${currentUser.displayName || 'Someone'} sent you a message`,
      senderId: currentUserId,
      timestamp: serverTimestamp(),
      read: false,
    });

    setInput('');
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  const renderItem = ({ item }) => {
    const isMe = item.sender._id === currentUserId;
    return (
      <TouchableOpacity onLongPress={() => handleLongPress(item)} style={[styles.messageBubble, isMe ? styles.myMessage : styles.otherMessage]}>
        <Text style={styles.messageText}>{item.text}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000' : '#fff' }]}>
      <Header />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={[styles.messageContainer, { backgroundColor: isDark ? '#000' : '#fff' }]}
        />

        <View style={[styles.inputContainer, { backgroundColor: isDark ? '#000' : '#fff' }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            style={[styles.input, { backgroundColor: isDark ? '#000' : '#fff', color: isDark ? '#fff' : '#000' }]}
            placeholderTextColor={isDark ? '#fff' : '#000'}
            placeholder="Type a message..."
          />
          <TouchableOpacity onPress={sendMessage} style={[styles.sendButton, { backgroundColor: isDark ? '#000' : '#fff' }]}>
            <Ionicons name="send-outline" size={24} color={isDark ? '#fff' : '#000'} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      <MessageOptionsModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onDelete={handleDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  messageContainer: { padding: 10 },
  messageBubble: {
    padding: 10,
    borderRadius: 10,
    marginVertical: 4,
    maxWidth: '75%',
  },
  myMessage: {
    backgroundColor: '#DCF8C6',
    alignSelf: 'flex-end',
    padding: 20,
  },
  otherMessage: {
    backgroundColor: '#E4E6EB',
    alignSelf: 'flex-start',
    padding: 20,
  },
  messageText: { fontSize: 16 },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
    paddingBottom: 30,
  },
  input: {
    flex: 1,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  sendButton: {
    justifyContent: 'center',
    paddingHorizontal: 15,
    borderRadius: 20,
    marginLeft: 8,
  },
});
