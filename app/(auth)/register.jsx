import { ScrollView, StyleSheet, Text, View,TextInput,KeyboardAvoidingView, Image, TouchableOpacity } from 'react-native'
import React,{useState} from 'react'
import {ThemedText} from "../../components/ThemedText"
import { router } from 'expo-router'
import { useColorScheme } from '@/hooks/useColorScheme';
import {auth,db} from "../../service/FirebaseConfig"
import {setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import * as ImagePicker from 'expo-image-picker';

export default function Register() {
  
  const isDark=useColorScheme()==="dark";
  const [username,setUsername]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
   const [image, setImage] = useState(null);

  const signUp = async () => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const uid = result.user.uid;

    // Save user data to Firestore
    await setDoc(doc(db, 'users', uid), {
      username: username,
      email: email,
      createdAt: serverTimestamp(),
      profilePicture: image || null,
    });

    alert("Account created successfully!");
    
  } catch (error) {
    alert(error.message);
    console.log("SignUp Error:", error);
  }
};


  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  return (
    <ScrollView style={{flex:1}}>
      <KeyboardAvoidingView style={{flex:1}}>
        <TouchableOpacity onPress={pickImage} style={{flex:1}}>
            {image ? (
              <Image source={{ uri: image }} style={styles.logo} />
            ) : (
              <Image source={require("../../assets/images/logo.jpg")} style={styles.logo} />
            )}
        
        </TouchableOpacity>
        <View style={{flex:1,alignItems:"center"}}>
          <ThemedText style={{fontStyle:'italic',fontSize:30,marginTop:10 }}>Register</ThemedText>
          <TextInput 
           style={[styles.input,{borderColor:isDark?"#fff":"#000",color:isDark?"#fff":"#000"}]}
           placeholder="username"
           value={username}
           onChangeText={(text)=>setUsername(text)}
           placeholderTextColor={isDark?"#fff":"#000"}
           keyboardType="default"
           />
          <TextInput 
           style={[styles.input,{borderColor:isDark?"#fff":"#000",color:isDark?"#fff":"#000"}]}
           placeholder="Email"
           value={email}
           onChangeText={(text)=>setEmail(text)}
           placeholderTextColor={isDark?"#fff":"#000"}
           keyboardType="email-address"
           />
          <TextInput 
           style={[styles.input,{borderColor:isDark?"#fff":"#000",color:isDark?"#fff":"#000"}]}
           placeholder="Password"
           value={password}
           onChangeText={(text)=>setPassword(text)}
           placeholderTextColor={isDark?"#fff":"#000"}
           secureTextEntry={true}
           />
          <TouchableOpacity onPress={signUp} style={[styles.button,{borderColor:isDark?"#fff":"#000",}]}>
            <Text style={[styles.text,{color:isDark?"#fff":"#000",}]}>SignUp </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button,{borderColor:isDark?"#fff":"#000",}]}>
            <Text style={[styles.text,{color:isDark?"#fff":"#000",}]}>Login With Google </Text>
          </TouchableOpacity>
          <Text style={[styles.text,{color:isDark?"#fff":"#000",}]}>have an account? <Text onPress={()=>router.push("/(auth)")} style={{color:"blue"}}>Login</Text></Text>
        </View>
      </KeyboardAvoidingView>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
    input:{
        borderWidth:1,
        borderColor:"black",
        margin:10,
        padding:10,
        width:"80%",
        borderRadius:15,
        
    },
    button:{
        borderWidth:1,
        borderColor:"black",
        margin:10,
        height:50,
        width:"50%",
        borderRadius:20,
    },
    text:{
        textAlign:"center",
        fontSize:20,
        padding:5,
        margin:10,
    },
    logo:{
        width:200,
        height:200,
        marginTop:100,
        marginLeft:100,
        borderRadius:100
    }
})