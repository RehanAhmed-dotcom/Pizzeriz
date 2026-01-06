import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ToastAndroid,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import Header from '../../components/Header';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import {clearCart} from '../../redux/pickupSlice';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import moment from 'moment';
import Toast from 'react-native-toast-message';
import {PostAPiwithToken} from '../../api/Api';
import {Picker} from '@react-native-picker/picker';
import {
  initPaymentSheet,
  presentPaymentSheet,
} from '@stripe/stripe-react-native';

export default function DateTime({route}) {
  const {name, location, id, tip, tax} = route.params;
  const item = route?.params?.item;
  // console.log('first')
  const isSwitchOn = route.params.isSwitchOn;
  const [selectedDateTime, setSelectedDateTime] = useState(null); // Store combined date-time
  const [availableDateTimes, setAvailableDateTimes] = useState([]); // Store all available date-time slots
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const cart = useSelector(state => state.pickup.items);
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const address = useSelector(state => state?.user?.user?.address);
  const dispatch = useDispatch();
  const {top} = useSafeAreaInsets();

  // Generate available date-time slots based on restaurant timings
  useEffect(() => {
    const generateDateTimeSlots = () => {
      const slots = [];
      const now = moment(); // Current date and time
      const maxDate = moment().add(30, 'days'); // Allow selection up to 7 days in the future

      // Loop through each day from now until maxDate
      let currentDate = moment(now);
      while (currentDate <= maxDate) {
        const dayOfWeek = currentDate.format('dddd'); // e.g., "Friday"
        const selectedTiming = item?.timmings.find(
          element => element.day === dayOfWeek,
        );

        if (selectedTiming) {
          const {open_time, close_time} = selectedTiming;
          let openMoment = moment(
            `${currentDate.format('YYYY-MM-DD')} ${open_time}`,
            'YYYY-MM-DD HH:mm',
          );
          const closeMoment = moment(
            `${currentDate.format('YYYY-MM-DD')} ${close_time}`,
            'YYYY-MM-DD HH:mm',
          );

          // If the current date is today, start from the next 15-minute interval
          if (currentDate.isSame(now, 'day')) {
            openMoment = moment(Math.ceil(now / 900000) * 900000); // Round up to the next 15-minute interval
          }

          // Generate time slots in 15-minute intervals
          while (openMoment <= closeMoment) {
            if (openMoment >= now) {
              // Only include future times
              slots.push({
                date: currentDate.format('YYYY-MM-DD'),
                time: openMoment.format('h:mm A'),
                display: `${dayOfWeek}, ${currentDate.format(
                  'M/D',
                )}, ${openMoment.format('h:mm A')}`,
              });
            }
            openMoment.add(15, 'minutes'); // 15-minute intervals
          }
        }
        currentDate.add(1, 'day'); // Move to the next day
      }
      setAvailableDateTimes(slots);
    };

    if (item?.timmings) {
      generateDateTimeSlots();
    }
  }, [item?.timmings]);

  const handleConfirmOrder = async () => {
    if (!selectedDateTime) {
      Toast.show({
        type: 'error',
        text1: 'Please select a date and time',
      });
      return;
    }

    setLoading(true);
    const orderData = {
      cart: cart.map(item => ({
        item_id: item.id,
        quantity: item.quantity,
        addOns: item.add_ons.map(addon => ({
          id: addon.id,
          quantity: addon.quantity || 1,
        })),
        special_instructions: item.special_instructions,
        isFromReward: '0',
      })),
      restaurant_id: `${id}`,
      address: address,
      picktime: selectedDateTime.time, // Pass the selected time
      pickdate: selectedDateTime.date, // Pass the selected date
      type: 'Drive Thru',
      tip: tip,
      tax: tax,
    };

    try {
      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/createOrder',
        orderData,
        {
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );
      if (response.data.status === 'success') {
        _PaymentAPi(response.data.order_id);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Could not place order, try again',
        });
      }
    } catch (error) {
      console.error('Error placing order:', error);
      Toast.show({
        type: 'error',
        text1: 'Error placing order',
      });
    } finally {
      setLoading(false);
    }
  };

  const _PaymentAPi = orderId => {
    setLoading(true);
    const formdata = new FormData();
    formdata.append('order_id', orderId);
    PostAPiwithToken({url: 'payment', Token: apiToken}, formdata)
      .then(res => {
        if (res.status === 'success') {
          setLoading(false);
          initializePaymentSheet(res);
        } else {
          setLoading(false);
          Toast.show({
            type: 'error',
            text1: 'Payment Error!',
            text2: 'Error In payment Creating!',
          });
        }
      })
      .catch(err => {
        setLoading(false);
        console.log('Order api error', err);
      });
  };

  const initializePaymentSheet = async response => {
    const {error} = await initPaymentSheet({
      customerId: response.customer,
      customerEphemeralKeySecret: response.ephemeralKey,
      paymentIntentClientSecret: response.paymentIntent,
      merchantDisplayName: 'Pizzeria Limone',
      allowsDelayedPaymentMethods: true,
      style: 'alwaysDark',
    });
    if (!error) {
      openPaymentSheet(response);
    } else {
      console.log('initializePaymentSheet Error:', error);
    }
  };

  const openPaymentSheet = async response => {
    const {error} = await presentPaymentSheet();
    if (error) {
      console.log('presentPaymentSheet Error: ', error);
    } else {
      _confirmPayment(response);
    }
  };

  const _confirmPayment = res => {
    setLoading(true);
    const formdata = new FormData();
    formdata.append('order_id', res.order_id);
    formdata.append('payment_intent_id', res.payment_intent_id);
    formdata.append('customer_id', res.customer);
    PostAPiwithToken({url: 'paymentConfirmation', Token: apiToken}, formdata)
      .then(res => {
        if (res.status === 'success') {
          setLoading(false);
          dispatch(clearCart());
          navigation.navigate('BottomNav', {screen: 'Pickup'});
          Toast.show({
            type: 'success',
            text1: 'Order Placed Successfully',
          });
        } else {
          setLoading(false);
          Toast.show({
            type: 'error',
            text1: 'Payment Error!',
            text2: 'Error In payment Creating!',
          });
        }
      })
      .catch(err => {
        setLoading(false);
        console.log('ConfirmPayment api error', err);
      });
  };

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title="Limone Lane" backButton />
      <View style={styles.content}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{name}</Text>
        </View>
        <Text style={styles.itemAddress}>{location}</Text>

        {/* Dropdown for selecting date and time */}
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedDateTime?.display || 'Unselected'}
            onValueChange={(itemValue, itemIndex) => {
              if (itemValue !== 'Unselected') {
                setSelectedDateTime(availableDateTimes[itemIndex - 1]);
              } else {
                setSelectedDateTime(null);
              }
            }}
            style={styles.picker}
            itemStyle={styles.pickerItem}>
            <Picker.Item
              label="Select Date and Time"
              value="Unselected"
              color="black"
            />
            {availableDateTimes.map((slot, index) => (
              <Picker.Item
                key={index}
                label={slot.display}
                value={slot.display}
                color={
                  selectedDateTime?.display === slot.display
                    ? '#FFCD00'
                    : 'black'
                }
              />
            ))}
          </Picker>
        </View>

        <TouchableOpacity
          style={[styles.completeButton, {opacity: selectedDateTime ? 1 : 0.5}]}
          onPress={() => {
            if (item?.status == 0) {
              Toast.show({
                type: 'error',
                text1: 'Closed!',
                text2: 'The reataurent is Currently Closed!',
              });
            } else {
              handleConfirmOrder();
            }
          }}
          disabled={!selectedDateTime || loading}>
          {loading ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Text style={styles.completeButtonText}>Confirm Date & Time</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  itemAddress: {
    fontSize: 14,
    color: '#7D7F88',
    marginBottom: 20,
    fontFamily: 'Helvetica',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 5,
    marginVertical: 20,
  },
  picker: {
    height: 50,
    width: '100%',
  },
  pickerItem: {
    backgroundColor: 'white', // White background for dropdown
  },
  completeButton: {
    width: '90%',
    alignSelf: 'center',
    backgroundColor: '#000',
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    position: 'absolute',
    bottom: '5%',
    left: '12%',
  },
  completeButtonText: {
    fontFamily: 'Helvetica-Bold',
    color: '#fff',
    fontSize: 16,
  },
});
