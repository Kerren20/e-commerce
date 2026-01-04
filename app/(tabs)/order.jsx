import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PieChart } from 'react-native-chart-kit';
import { db, auth } from '../../service/FirebaseConfig';
import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  updateDoc
} from 'firebase/firestore';

export default function OrderScreen() {
  const [ordersMade, setOrdersMade] = useState([]);
  const [ordersReceived, setOrdersReceived] = useState([]);

  // Real-time listener for orders
  useEffect(() => {
    if (!auth.currentUser) return;

    // Orders where current user is the buyer
    const qMade = query(
      collection(db, 'orders'),
      where('buyerId', '==', auth.currentUser.uid)
    );

    // Orders where current user is the seller
    const qReceived = query(
      collection(db, 'orders'),
      where('sellerId', '==', auth.currentUser.uid)
    );

    const unsubMade = onSnapshot(qMade, (snapshot) => {
      const madeData = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setOrdersMade(madeData);
    });

    const unsubReceived = onSnapshot(qReceived, (snapshot) => {
      const receivedData = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setOrdersReceived(receivedData);
    });

    return () => {
      unsubMade();
      unsubReceived();
    };
  }, []);

  // Update order status
  const handleUpdateStatus = async (orderId, currentStatus) => {
    const statuses = ['Processing', 'Shipped', 'Delivered'];
    const nextStatusIndex = (statuses.indexOf(currentStatus) + 1) % statuses.length;
    const nextStatus = statuses[nextStatusIndex];

    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: nextStatus
      });
      Alert.alert('Status Updated', `Order status changed to ${nextStatus}`);
    } catch (error) {
      console.error('Error updating status: ', error);
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const chartData = [
    {
      name: 'Sold',
      population: ordersReceived.length,
      color: '#FF8C00',
      legendFontColor: '#444',
      legendFontSize: 14,
    },
    {
      name: 'Bought',
      population: ordersMade.length,
      color: '#1E90FF',
      legendFontColor: '#444',
      legendFontSize: 14,
    },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Delivered':
        return { color: 'green' };
      case 'Shipped':
        return { color: '#007AFF' };
      case 'Processing':
        return { color: '#FFA500' };
      default:
        return { color: '#888' };
    }
  };

  const renderOrderCard = (order, type) => (
    <View key={order.id} style={styles.card}>
      <View style={styles.row}>
        <Ionicons name="cube-outline" size={20} color="#555" />
        <Text style={styles.orderId}>Order #{order.id}</Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>Item:</Text>
        <Text style={styles.value}>{order.title}</Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>Status:</Text>
        <Text style={[styles.status, getStatusStyle(order.status)]}>{order.status}</Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>Total:</Text>
        <Text style={styles.value}>${order.price}</Text>
      </View>

      {type === 'received' && (
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => handleUpdateStatus(order.id, order.status)}
        >
          <Text style={styles.actionText}>Update Status</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Orders Made</Text>
      {ordersMade.map((order) => renderOrderCard(order, 'made'))}

      <Text style={styles.heading}>Orders Received</Text>
      {ordersReceived.map((order) => renderOrderCard(order, 'received'))}

      <Text style={styles.heading}>Sales Summary</Text>
      <PieChart
        data={chartData}
        width={Dimensions.get('window').width - 30}
        height={220}
        chartConfig={{
          backgroundColor: '#fff',
          backgroundGradientFrom: '#fff',
          backgroundGradientTo: '#fff',
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(30, 144, 255, ${opacity})`,
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="20"
        absolute
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    backgroundColor: '#F5F5F5',
    flex: 1,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginVertical: 12,
    color: '#333',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 3,
  },
  orderId: {
    marginLeft: 8,
    fontWeight: '600',
    color: '#444',
  },
  label: {
    fontWeight: '500',
    color: '#555',
  },
  value: {
    fontWeight: '600',
    color: '#333',
  },
  status: {
    fontWeight: '700',
  },
  actionBtn: {
    marginTop: 10,
    backgroundColor: '#1E90FF',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionText: {
    color: '#fff',
    fontWeight: '600',
  },
});
