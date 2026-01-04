// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { initializeAuth,getReactNativePersistence} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDN9RGpHdiI7bp4_kV2yahJsI7IqCaRZWA",
  authDomain: "e-commerce-57043.firebaseapp.com",
  projectId: "e-commerce-57043",
  storageBucket: "e-commerce-57043.firebasestorage.app",
  messagingSenderId: "888037973383",
  appId: "1:888037973383:web:aaa2fa33d0f148017d8722",
  measurementId: "G-KX5ZKLX24R"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
export const db = getFirestore(app);