import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import axios from 'axios';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import Header from '../../components/Header';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import StepIndicator from 'react-native-step-indicator';
import moment from 'moment';

const OrderDetails = () => {
  const route = useRoute();
  const {id} = route.params;
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const navigation = useNavigation();
  const [orderData, setOrderData] = useState(null);
  console.log('order data', JSON.stringify(orderData));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const {top} = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [timeDifference, setTimeDifference] = useState('');

  const calculateItemBreakdown = item => {
    const basePrice = Number(item.price) || 0;
    const addonsTotal =
      item.addons?.reduce(
        (sum, addon) => sum + Number(addon.totalprice || 0),
        0,
      ) || 0;
    const subtotalSingle = basePrice + addonsTotal;
    const subtotalWithQuantity = subtotalSingle * (item.quantity || 1);

    return {
      basePrice,
      addonsTotal,
      subtotalSingle,
      subtotalWithQuantity,
    };
  };
  const calculateOrderTotals = order => {
    const subtotal = order.order_details.reduce((sum, detail) => {
      const breakdown = calculateItemBreakdown(detail);
      return sum + breakdown.subtotalWithQuantity;
    }, 0);

    const taxPercentage = order.tax ? Number(order.tax) / subtotal : 0;
    const taxAmount = subtotal * taxPercentage;
    const tip = Number(order.tip || 0);
    const deliveryFee = Number(order.deliveryfee || 0);
    const finalTotal = subtotal + taxAmount + tip + deliveryFee;

    return {
      subtotal: subtotal.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      tip: tip.toFixed(2),
      deliveryFee: deliveryFee.toFixed(2),
      finalTotal: finalTotal.toFixed(2),
    };
  };
  const stepLabels = ['New Order', 'In Progress', 'Ready', 'Completed'];

  const statusToStepIndex = {
    Placed: 0,
    Received: 3, // Maps to "Completed" step
    Confirmed: 1,
    'In Progress': 1,
    Ready: 2,
    'In-Progress': 2,
    Completed: 3,
  };

  // Modified customStyles to ensure all completed steps are filled yellow
  const customStyles = {
    stepIndicatorSize: 30,
    currentStepIndicatorSize: 35,
    separatorStrokeWidth: 2,
    currentStepStrokeWidth: 3,
    stepStrokeCurrentColor: '#FFCD00',
    stepStrokeWidth: 3,
    stepStrokeFinishedColor: '#FFCD00',
    stepStrokeUnFinishedColor: '#A0A5BA',
    separatorFinishedColor: '#FFCD00',
    separatorUnFinishedColor: '#A0A5BA',
    stepIndicatorFinishedColor: '#FFCD00', // Filled yellow for completed steps
    stepIndicatorUnFinishedColor: '#E8E8E8',
    stepIndicatorCurrentColor: '#FFCD00', // Changed to yellow instead of white
    stepIndicatorLabelFontSize: 13,
    currentStepIndicatorLabelFontSize: 13,
    stepIndicatorLabelCurrentColor: '#000',
    stepIndicatorLabelFinishedColor: '#FFFFFF',
    stepIndicatorLabelUnFinishedColor: '#A0A5BA',
    labelColor: '#A0A5BA',
    labelSize: 13,
    currentStepLabelColor: '#FFCD00',
  };

  useEffect(() => {
    if (orderData?.created_at && orderData?.expected_time) {
      const updateTimer = () => {
        const createdAt = moment(orderData.created_at);
        const expectedTime = moment(orderData.expected_time);
        const now = moment();

        if (now.isAfter(expectedTime)) {
          setTimeDifference('Overdue');
        } else {
          const diff = expectedTime.diff(now);
          const duration = moment.duration(diff);
          const hours = Math.floor(duration.asHours());
          const minutes = duration.minutes();
          const seconds = duration.seconds();
          setTimeDifference(`${hours}h ${minutes}m ${seconds}s remaining`);
        }
      };

      updateTimer();
      const timer = setInterval(updateTimer, 1000);
      return () => clearInterval(timer);
    }
  }, [orderData]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `https://pizzerialimoneapp.com/api/order/${id}`,
        {
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );
      console.log('response', response);
      if (response.data && response.data.status === 'success') {
        setOrderData(response.data.order);
      } else {
        setError('Failed to fetch order details');
      }
    } catch (err) {
      console.log('err', err);
      setError('An error occurred while fetching order details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id, apiToken]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrderDetails();
  };

  const renderOrderItem = ({item}) => {
    const breakdown = calculateItemBreakdown(item);

    return (
      <View style={styles.itemContainer}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemQuantity}>{item.quantity}x</Text>
          <Text style={styles.itemName}>{item.item?.iname || 'Item'}</Text>
          <Text style={styles.itemPrice}>
            ${breakdown.subtotalWithQuantity.toFixed(2)}
          </Text>
        </View>
        <Text style={styles.itemDescription}>
          {item.item?.description || 'No description available'}
        </Text>
        <Text style={styles.basePrice}>
          Base price: ${breakdown.basePrice.toFixed(2)}
        </Text>

        {item.addons?.length > 0 && (
          <View style={styles.addonsContainer}>
            {item.addons.map((addon, index) => (
              <View key={index} style={styles.addonItem}>
                <Text style={styles.addonName}>
                  + {addon.quantity}x {addon.detail.extra}
                </Text>
                <Text style={styles.addonPrice}>
                  ${Number(addon.totalprice).toFixed(2)}
                </Text>
              </View>
            ))}
            <View style={styles.addonTotal}>
              <Text style={styles.addonTotalLabel}>Add-Ons TOTAL:</Text>
              <Text style={styles.addonTotalPrice}>
                ${breakdown.addonsTotal.toFixed(2)}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFCD00" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const displayOrder = orderData;
  const currentPosition = statusToStepIndex[displayOrder?.order_status] || 0;
  const totals = calculateOrderTotals(displayOrder);

  const renderLabel = ({position, label, currentPosition}) => {
    const formattedLabel = label.charAt(0).toUpperCase() + label.slice(1);
    const isActive = position === currentPosition;
    const isCompleted = position <= currentPosition; // Changed from < to <=

    return (
      <Text
        style={{
          fontSize: 13,
          color: isActive || isCompleted ? '#FFCD00' : '#A0A5BA',
          fontWeight: isActive ? 'bold' : 'normal',
        }}>
        {formattedLabel}
      </Text>
    );
  };

  const subtotal = displayOrder?.order_details
    ? displayOrder.order_details
        .reduce((sum, item) => {
          const basePrice = parseFloat(item.price) * item.quantity;
          const addOnsTotal =
            item.addons?.reduce(
              (acc, addon) => acc + parseFloat(addon.totalprice),
              0,
            ) || 0;
          return sum + basePrice + addOnsTotal;
        }, 0)
        .toFixed(2)
    : '0.00';
  const tip = displayOrder?.tip
    ? parseFloat(displayOrder.tip).toFixed(2)
    : '0.00';
  const tax = displayOrder?.tax
    ? parseFloat(displayOrder?.tax).toFixed(2)
    : '0.00';
  const total = displayOrder?.amount
    ? parseFloat(displayOrder.amount).toFixed(2)
    : '0.00';

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title="Order Detail" backButton />
      <View style={styles.stepIndicatorContainer}>
        <StepIndicator
          customStyles={customStyles}
          currentPosition={currentPosition}
          labels={stepLabels}
          stepCount={stepLabels.length}
          renderLabel={renderLabel}
        />
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View style={styles.orderInfoContainer}>
          <Text style={styles.heading}>ORDER INFORMATION</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order ID</Text>
            <Text style={styles.infoValue}>{displayOrder?.order_id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Date</Text>
            <Text style={styles.infoValue}>{displayOrder?.order_date}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Time</Text>
            <Text style={styles.infoValue}>
              {moment(displayOrder?.created_at).format('hh:mm A') || 'N/A'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Type</Text>
            <Text style={styles.infoValue}>{displayOrder?.type}</Text>
          </View>
        </View>

        <View style={styles.orderItemsContainer}>
          <Text style={styles.heading}>ORDER ITEMS</Text>
          {displayOrder?.order_details &&
          displayOrder.order_details.length > 0 ? (
            displayOrder.order_details.map((item, index) => (
              <View key={index}>{renderOrderItem({item})}</View>
            ))
          ) : (
            <Text style={styles.noItemsText}>
              No items found for this order
            </Text>
          )}
        </View>

        <View style={styles.totalPriceContainer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>${totals.subtotal}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax</Text>
            <Text style={styles.totalValue}>${totals.taxAmount}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tip</Text>
            <Text style={styles.totalValue}>${totals.tip}</Text>
          </View>
          {displayOrder?.deliveryfee && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Delivery Fee</Text>
              <Text style={styles.totalValue}>${totals.deliveryFee}</Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL</Text>
            <Text style={styles.totalValue}>${totals.finalTotal}</Text>
          </View>

          {orderData?.expected_time && orderData.order_status !== 'Pending' && (
            <View style={styles.timerContainer}>
              <Text style={styles.expectedTime}>
                Expected:{' '}
                {moment(orderData.expected_time).format('MMM D, YYYY hh:mm A')}
              </Text>
              <Text
                style={[
                  styles.timerText,
                  {color: timeDifference === 'Overdue' ? 'red' : '#FFCD00'},
                ]}>
                {timeDifference}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: 'red',
  },
  stepIndicatorContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  heading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 10,
  },
  orderInfoContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  infoValue: {
    fontSize: 14,
    color: '#000',
  },
  orderItemsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  itemContainer: {
    marginBottom: 15,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemQuantity: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    marginRight: 5,
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  itemDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 3,
  },
  basePrice: {
    fontSize: 12,
    color: '#666',
    marginTop: 3,
  },
  addonsContainer: {
    marginTop: 5,
  },
  addonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  addonName: {
    fontSize: 12,
    color: '#666',
  },
  addonPrice: {
    fontSize: 12,
    color: '#666',
  },
  addonTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  addonTotalLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  addonTotalPrice: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  noItemsText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 15,
  },
  totalPriceContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  timerContainer: {
    marginTop: 15,
    alignItems: 'center',
  },
  expectedTime: {
    fontSize: 14,
    color: '#000',
    marginBottom: 5,
  },
  timerText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default OrderDetails;
