import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import {useSelector} from 'react-redux';
import {widthPercentageToDP} from 'react-native-responsive-screen';
import Header from '../../components/Header';
import AntDesign from 'react-native-vector-icons/AntDesign';
import moment from 'moment';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  console.log('orders', orders);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const apiToken = useSelector(state => state.user?.user?.api_token);
  const [refreshing, setRefreshing] = useState(false);

  // Define fetchOrderHistory outside useEffect to reuse it
  const fetchOrderHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        'https://pizzerialimoneapp.com/api/orderHistory',
        {
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );
      if (response.data.status === 'success') {
        setOrders(response.data.order_history);
      } else {
        console.error('Failed to fetch order history');
      }
    } catch (error) {
      console.error('Error fetching order history', error);
    } finally {
      setLoading(false);
      setRefreshing(false); // Reset refreshing state when done
    }
  };

  useEffect(() => {
    fetchOrderHistory();
  }, [apiToken]);

  const onRefresh = () => {
    setRefreshing(true); // Set refreshing to true when pull-to-refresh is triggered
    fetchOrderHistory(); // Call the fetch function
  };

  const formatOrderItems = orderDetails => {
    if (!orderDetails || orderDetails.length === 0) return '';

    return orderDetails.map(detail => detail.item.iname).join(', ');
  };

  const renderItem = ({item}) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() =>
        navigation.navigate('OrderDetails', {
          id: item.order_id,
          order: item,
        })
      }>
      <View style={styles.orderContent}>
        <View style={styles.orderHeaderRow}>
          <Text style={styles.orderIdLabel}>Order ID</Text>
          <Text style={styles.orderId}>{item.order_id}</Text>
        </View>

        <Text style={styles.orderItems}>
          {formatOrderItems(item.order_details)}
        </Text>

        <View style={styles.orderFooterRow}>
          <Text style={styles.orderDate}>
            {item.order_date} at{' '}
            {moment(item?.created_at).format('hh:mm A') || 'N/A'} •
          </Text>
          <Text style={styles.orderTotal}>
            {' '}
            Total: ${parseFloat(item.amount).toFixed(2)}
          </Text>
        </View>
        {item?.expected_time && (
          <Text style={styles.orderTotal}>
            Expected Time: {item?.expected_time} mins
          </Text>
        )}
      </View>

      <View style={styles.chevronContainer}>
        <AntDesign name="right" size={26} color="black" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Orders History" backButton />

      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#000" style={styles.loader} />
        ) : orders.length === 0 ? (
          <View style={styles.noOrdersContainer}>
            <Image
              source={require('../../assets/img/noData.png')}
              style={styles.noOrdersImage}
            />
            <Text style={styles.noOrdersText}>No orders found</Text>
          </View>
        ) : (
          <FlatList
            data={orders.reverse()}
            renderItem={renderItem}
            keyExtractor={item => item.order_id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
    paddingHorizontal: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  listContent: {
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  loader: {
    flex: 1,
  },
  noOrdersContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noOrdersImage: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  noOrdersText: {
    fontSize: 16,
    color: '#777',
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  orderContent: {
    flex: 1,
  },
  orderHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderIdLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginRight: 8,
  },
  orderId: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  orderItems: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  orderFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderDate: {
    fontSize: 13,
    color: '#888',
  },
  orderTotal: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  chevronContainer: {
    padding: 10,
  },
  chevron: {
    fontSize: 20,
    color: '#ccc',
    fontWeight: 'bold',
  },
});
