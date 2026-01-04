import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import StarRating from 'react-native-star-rating-widget';
import { TextInput, Button } from 'react-native';
import { addDoc, collection } from 'firebase/firestore';
import { auth, db } from '../service/FirebaseConfig';


export default function Review() {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const user = auth.currentUser;

  return (
    <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 16, marginBottom: 8 }}>Rate this item</Text>
        
        <StarRating
            rating={rating}
            onChange={setRating}
            starSize={30}
        />

        <TextInput
            placeholder="Write a comment..."
            value={comment}
            onChangeText={setComment}
            style={{
            backgroundColor: '#f0f0f0',
            marginTop: 10,
            padding: 10,
            borderRadius: 6
            }}
            multiline
        />

        <Button
            title="Submit Review"
            disabled={rating === 0 || !user}
            onPress={async () => {
            try {
                await addDoc(collection(db, `posts/${id}/reviews`), {
                stars: rating,
                comment,
                userId: user.uid,
                userName: user.displayName || 'Anonymous',
                createdAt: new Date()
                });
                setRating(0);
                setComment('');
                alert('Review submitted!');
            } catch (err) {
                alert('Error posting review');
            }
            }}
        />
        </View>

  )
}

const styles = StyleSheet.create({})