import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  KeyboardAvoidingView,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../service/FirebaseConfig';
import CustomHeader from '../../components/CustomHeader';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function Post() {
  const isDark = useColorScheme() === 'dark';
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState(null);

  const user = auth.currentUser;

 const pickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 1,
    base64: true // 👈 Add this
  });

  if (!result.canceled) {
    const base64Img = `data:image/jpeg;base64,${result.assets[0].base64}`;
    setImage(base64Img); // Store the base64 string
  }
};


 const handlePostItem = async () => {
  try {
    if (!image || !category || !description || !price || !title) {
      alert('Please fill in all fields.');
      return;
    }

    await addDoc(collection(db, 'posts'), {
      category: category || null,
      title: title || null,
      description: description || null,
      price: price || null,
      itemPicture: image || null,
      createdAt: serverTimestamp(),
      ownerId: user?.uid ?? "unknown", // Safe fallback
      ownerName: user?.email ?? "Anonymous",
    });

    alert('Item posted successfully!');
    setCategory('');
    setTitle('');
    setDescription('');
    setPrice('');
    setImage(null);
  } catch (error) {
    console.error('Error posting item:', error);
    alert('Failed to post item. Try again.');
  }
};


  return (
    <View style={{ flex: 1, backgroundColor: isDark ? '#121212' : '#fff' }}>
      <CustomHeader />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.formContainer}>
            {/* Image Picker */}
            <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
              {image ? (
                <Image source={{ uri: image }} style={styles.imagePreview} />
              ) : (
                <Image
                  source={require('../../assets/images/logo.jpg')}
                  style={styles.imagePreview}
                />
              )}
              <Text style={styles.pickImageText}>Tap to Add Image</Text>
            </TouchableOpacity>

            {/* Category Picker */}
            <View style={[styles.pickerContainer, { borderColor: isDark ? '#888' : '#ccc' }]}>
              <Picker
                selectedValue={category}
                onValueChange={(value) => setCategory(value)}
                dropdownIconColor={isDark ? '#fff' : '#000'}
                style={{ color: isDark ? '#fff' : '#000' }}
              >
                <Picker.Item label="Select a Category" value="" enabled={false} />
                <Picker.Item label="Clothing" value="clothing" />
                <Picker.Item label="Electronics" value="electronics" />
                <Picker.Item label="Books" value="books" />
                <Picker.Item label="Home" value="home" />
                <Picker.Item label="Beauty" value="beauty" />
              </Picker>
            </View>

            {/* Title */}
            <TextInput
              style={[
                styles.input,
                { borderColor: isDark ? '#888' : '#ccc', color: isDark ? '#fff' : '#000' },
              ]}
              placeholder="Title"
              placeholderTextColor={isDark ? '#888' : '#aaa'}
              value={title}
              onChangeText={setTitle}
            />

            {/* Description */}
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                { borderColor: isDark ? '#888' : '#ccc', color: isDark ? '#fff' : '#000' },
              ]}
              placeholder="Description"
              placeholderTextColor={isDark ? '#888' : '#aaa'}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
            />

            {/* Price */}
            <TextInput
              style={[
                styles.input,
                { borderColor: isDark ? '#888' : '#ccc', color: isDark ? '#fff' : '#000' },
              ]}
              placeholder="Price (e.g., $25)"
              placeholderTextColor={isDark ? '#888' : '#aaa'}
              keyboardType="decimal-pad"
              value={price}
              onChangeText={setPrice}
            />

            {/* Post Button */}
           
          </View>
          
        </ScrollView>
        <View style={{alignItems:'center'}}>

          <TouchableOpacity
              style={[
                styles.button,
                {
                  backgroundColor:
                    !image || !category || !description || !price || !title
                      ? isDark ? '#444' : '#ccc'
                      : isDark ? '#1e90ff' : '#007aff',
                },
              ]}
              disabled={!image || !category || !description || !price || !title}
              onPress={handlePostItem}
            >
              <Text style={styles.buttonText}>Post Item</Text>
            </TouchableOpacity>

        </View>
      </KeyboardAvoidingView>
      
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 20,
    alignItems: 'center',
    minHeight: '100%',
  },
  formContainer: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)', // subtle tint
    paddingVertical: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  imagePicker: {
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 16,
    padding: 12,
  },
  imagePreview: {
    width: 300,
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  pickImageText: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '500',
    color: '#888',
  },
  pickerContainer: {
    width: '90%',
    borderWidth: 1,
    borderRadius: 12,
    marginVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  input: {
    width: '90%',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginVertical: 10,
    fontSize: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    marginTop: 25,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '90%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 0.5,
  },
});

