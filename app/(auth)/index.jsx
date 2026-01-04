import { ScrollView, StyleSheet, Text, View,TextInput,KeyboardAvoidingView, Image, TouchableOpacity } from 'react-native'
import React,{useEffect,useState} from 'react'
import {ThemedText} from "../../components/ThemedText"
import { router } from 'expo-router'
import { useColorScheme } from '@/hooks/useColorScheme';
import { auth, db } from '../../service/FirebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';

export default function Login() {
  
  const isDark=useColorScheme()==="dark";
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

    const handleLogin = () => {
      signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          // Signed in 
          const user = userCredential.user;
          console.log('User logged in:', user);
          router.push('/tabs/store');
        })
        .catch((error) => {
          const errorCode = error.code;
          const errorMessage = error.message;
          console.error('Login error:', errorCode, errorMessage);
        });
    };

  return (
    <ScrollView style={{flex:1}}>
      <KeyboardAvoidingView style={{flex:1}}>
        <View>
            <Image
              source={require('../../assets/images/logo.jpg')}
              style={styles.logo}
            />
        </View>
        <View style={{flex:1,alignItems:"center"}}>
          <ThemedText>Login</ThemedText>
          <TextInput 
           style={[styles.input,{borderColor:isDark?"#fff":"#000",color:isDark?"#fff":"#000"}]}
           placeholder="Email"
           value={email}
           onChangeText={setEmail}
           placeholderTextColor={isDark?"#fff":"#000"}
           keyboardType="email-address"
           />
          <TextInput 
           style={[styles.input,{borderColor:isDark?"#fff":"#000",color:isDark?"#fff":"#000"}]}
           placeholder="Password"
           value={password}
           onChangeText={setPassword}
           placeholderTextColor={isDark?"#fff":"#000"}
           secureTextEntry={true}
           />
          <TouchableOpacity onPress={handleLogin} style={[styles.button,{borderColor:isDark?"#fff":"#000",}]}>
            <Text style={[styles.text,{color:isDark?"#fff":"#000",}]}>Login </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button,{borderColor:isDark?"#fff":"#000",}]}>
            <Text style={[styles.text,{color:isDark?"#fff":"#000",}]}>Login With Google </Text>
          </TouchableOpacity>
          <Text style={[styles.text,{color:isDark?"#fff":"#000",}]}>Don't have an account? <Text onPress={()=>router.push("/register")} style={{color:"blue"}}>Register</Text></Text>
        </View>
      </KeyboardAvoidingView>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
    input:{
        borderWidth:4,
        borderColor:"black",
        margin:10,
        padding:10,
        width:"70%",
        borderRadius:10,
    },
    button:{
        borderWidth:1,
        borderColor:"black",
        margin:15,
        
        width:"60%",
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