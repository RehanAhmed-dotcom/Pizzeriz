import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
  Modal,
  RefreshControl,
  FlatList,
  Alert,
  ImageBackground,
  ToastAndroid,
  Switch,
  TextInput,
} from 'react-native';
import Header from '../../components/Header';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import axios from 'axios';
import {clearCart, removeFromCart, updateQuantity} from '../../redux/cartSlice';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {AllGetAPI, PostAPiwithToken} from '../../api/Api';
import {
  initPaymentSheet,
  presentPaymentSheet,
} from '@stripe/stripe-react-native';
import Toast from 'react-native-toast-message';
import {SwipeListView} from 'react-native-swipe-list-view';
const {width, height} = Dimensions.get('window');

export default function Cart() {
  const [isReviewModalVisible, setReviewModalVisible] = useState(false);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const orderMethod = useSelector(state => state.user.orderMethod);
  const address = useSelector(state => state?.user?.user?.address);
  const [isSwitchOn, setIsSwitchOn] = useState(false);
  const toggleSwitch = () => setIsSwitchOn(!isSwitchOn);
  const [isLoading, setIsLoading] = useState(false);
  // Get the cart items from Redux
  const cartItems = useSelector(state => state.cart.items);
  console.log('cart item', JSON.stringify(cartItems));
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const selectedRestaurant = useSelector(
    state => state?.user?.selectedRestaurant?.id,
  );
  const selectedRestaurant1 = useSelector(
    state => state?.user?.selectedRestaurant,
  );
  const [restaurantDetail, setrestaurantDetail] = useState([]);
  console.log('restaurantDetail', restaurantDetail);
  const _resturentDetailApi = () => {
    AllGetAPI({
      url: `showrestaurant/${selectedRestaurant1?.id}`,
      Token: apiToken,
    })
      .then(res => {
        if (res.status === 'success') {
          console.log('response of resturent detail api', res);
          setrestaurantDetail(res?.restaurant);
        } else {
          console.log('errrrror', res);
        }
      })
      .catch(err => {
        console.log('API error', err);
      });
  };
  useEffect(() => {
    _resturentDetailApi();
  }, []);

  console.log('selectedRestaurant1', JSON.stringify(selectedRestaurant1));
  const [trewardsData, settrewardsData] = useState('');
  const [dollarEquivalent, setDollarEquivalent] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [bacendCoins, setbacendCoins] = useState(1200);
  const [isTipModalVisible, setTipModalVisible] = useState(false);
  const [tipAmount, setTipAmount] = useState(0);
  const [tipPercentage, setTipPercentage] = useState(0);
  console.log('tipAmount', tipAmount);
  // Calculate subtotal by summing up the total price of each item in the cart
  const subtotal = cartItems.reduce((acc, item) => acc + item.totalPrice, 0);
  const [discountedprice, setdiscountedprice] = useState('');
  const deliveryCharge = orderMethod === 'delivery' ? 5 : 0;
  const total = isSwitchOn
    ? subtotal + deliveryCharge - Math.min(dollarEquivalent, 5) // Cap the discount at $5
    : subtotal + deliveryCharge;
  const taxAmount =
    parseFloat(total?.toFixed(2)) *
    (parseFloat(selectedRestaurant1?.Tax) / 100);
  const totalAmount = parseFloat(total?.toFixed(2)) + taxAmount + tipAmount;

  console.log('taxamount---', taxAmount.toFixed(2));
  const _getRewardApi = () => {
    AllGetAPI({url: 'getRewards', Token: apiToken})
      .then(res => {
        if (res.status === 'success') {
          settrewardsData(res.t_points);
          // Calculate the equivalent dollar value
          const equivalent = (res.t_points / res.conversion_rate) * 1;
          const cappedEquivalent = Math.min(equivalent, 5);
          setDollarEquivalent(cappedEquivalent);
          setdiscountedprice(equivalent);
        } else {
          console.log('errrrror', res);
        }
      })
      .catch(err => {
        console.log('API error', err);
      });
  };

  // Recalculate tip when subtotal changes
  useEffect(() => {
    if (tipPercentage > 0) {
      const newTipAmount = ((subtotal * tipPercentage) / 100).toFixed(2);
      setTipAmount(parseFloat(newTipAmount));
    }
  }, [subtotal, tipPercentage]);

  const handleRemoveFromCart = item => {
    const {productId} = item;
    dispatch(removeFromCart({productId}));
    setTipAmount(0);
    setTipPercentage(0);
  };

  const fetchCartData = async () => {
    try {
      console.log('cart reloaded');
    } catch (error) {
      console.log('Error reloading cart:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCartData();
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      _getRewardApi();
    }, []),
  );

  const confirmRemoveFromCart = productId => {
    Alert.alert(
      'Are you sure?',
      'Do you want to remove this item from your cart?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => handleRemoveFromCart(productId),
        },
      ],
      {cancelable: true},
    );
  };

  const openReviewModal = () => {
    setReviewModalVisible(true);
  };

  const closeReviewModal = () => {
    setReviewModalVisible(false);
  };

  const handleCompleteOrder = async () => {
    try {
      const orderData = {
        cart: cartItems.map(item => ({
          item_id: item.productId,
          quantity: item.quantity,
          addOns: item.addOns
            ? item.addOns.map(addon => ({
                id: addon.id,
                quantity: addon.quantity || 1,
              }))
            : [],
          special_instructions: item.special_instructions,
          isFromReward: item.isFromReward,
        })),
        address: address,
        type: orderMethod,
        restaurant_id: selectedRestaurant,
        tip: tipAmount,
        tax: taxAmount,
        // used_coins: isSwitchOn ? '1' : '0',
      };
      console.log('orderData in create order api', JSON.stringify(orderData));

      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/createOrder',
        orderData,
        {
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );
      console.log('response before----', response.data);
      if (response.data.status === 'success') {
        if (response.data.order_amount > 0) {
          console.log('res of create order---', response.data);

          _PaymentAPi(response.data.order_id);
        } else {
          _confirmPayment(response.data);
        }
      } else {
        console.log('errrrrorrrr', response);
        Alert.alert('Error', response.data.message || 'Failed to place order');
      }
    } catch (error) {
      console.log('errrrrorrrr', error);

      console.error(
        'Error placing order:',
        error.response ? error.response.data : error.message,
      );
      Alert.alert('Error', 'An error occurred while placing the order.');
    } finally {
      closeReviewModal();
    }
  };

  const _PaymentAPi = orderId => {
    setIsLoading(true);
    const formdata = new FormData();
    formdata.append('order_id', orderId);

    PostAPiwithToken({url: 'payment', Token: apiToken}, formdata)
      .then(res => {
        console.log('res of payment api', res);

        if (res.status == 'success') {
          setIsLoading(false);
          initializePaymentSheet(res);
        } else {
          setIsLoading(false);
          Toast.show({
            type: 'error',
            text1: 'Payment Error!',
            text2: 'Error In payment Creating!',
          });
        }
      })
      .catch(err => {
        setIsLoading(false);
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
      console.log('Payment sheet presented successfully');
      _confirmPayment(response);
    }
  };

  const _confirmPayment = res => {
    setIsLoading(true);
    const formdata = new FormData();
    formdata.append('order_id', res.order_id);
    formdata.append(
      'payment_intent_id',
      res.payment_intent_id ? res.payment_intent_id : '',
    );
    formdata.append('customer_id', res.customer ? res.customer : '');

    PostAPiwithToken({url: 'paymentConfirmation', Token: apiToken}, formdata)
      .then(res => {
        if (res.status === 'success') {
          setIsLoading(false);
          dispatch(clearCart());
          navigation.navigate('Congrats');
          setTipAmount(0);

          Toast.show({
            type: 'success',
            text1: 'Order Placed Successfully',
          });
        } else {
          setIsLoading(false);
          Toast.show({
            type: 'error',
            text1: 'Payment Error!',
            text2: 'Error In payment Creating!',
          });
        }
      })
      .catch(err => {
        setIsLoading(false);
        console.log('ConfirmPayment api error', err);
      });
  };
  const {top} = useSafeAreaInsets();

  if (!cartItems || cartItems.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: top,
        }}>
        <Text style={{fontFamily: 'Helvetica-Bold', color: '#1A1E25'}}>
          Cart is empty
        </Text>
      </View>
    );
  }

  const renderHiddenItem = ({item}) => (
    <View style={styles.deleteButton}>
      <View></View>
      <TouchableOpacity
        onPress={() => {
          handleRemoveFromCart(item);
        }}>
        <Image
          source={require('../../assets/icons/Delete.png')}
          style={styles.deleteIcon}
        />
      </TouchableOpacity>
    </View>
  );

  // Calculate addon total for display
  const calculateAddonTotal = addOns => {
    if (!addOns || addOns.length === 0) return 0;
    return addOns.reduce(
      (sum, addon) => sum + parseFloat(addon.price) * (addon.quantity || 1),
      0,
    );
  };

  return (
    <ScrollView style={[styles.container, {marginTop: top}]}>
      <Header title="Cart" />
      <View style={{paddingHorizontal: 20}}>
        {restaurantDetail.status == 0 && (
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              color: 'red',
              textAlign: 'center',
            }}>
            The restaurant is currently closed.
          </Text>
        )}

        <View style={styles.cartItemsContainer}>
          <SwipeListView
            data={cartItems}
            renderItem={({item, index}) => (
              <View style={styles.cartItem}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    width: wp(80),
                  }}>
                  <View style={styles.backimage}>
                    <Image
                      source={{uri: item.image}}
                      style={styles.itemImage}
                    />
                  </View>
                  <View style={{marginLeft: wp(2)}}>
                    <Text style={styles.itemName}>
                      {item.name} x{item.quantity}
                    </Text>

                    {/* Display base price separate from addons */}
                    <Text style={styles.itemBasePrice}>
                      Base: ${item.price.toFixed(2)}
                    </Text>

                    {/* Display each addon */}
                    {item.addOns && item.addOns.length > 0 && (
                      <View style={styles.addonsContainer}>
                        <Text style={styles.addonsTitle}>Add-ons:</Text>
                        {item.addOns.map((addon, idx) => (
                          <View key={idx} style={styles.addonItem}>
                            <Text style={styles.addonName} numberOfLines={1}>
                              • {addon.extra} (x{addon.quantity || 1})
                            </Text>
                            <Text style={styles.addonPrice}>
                              $
                              {(
                                parseFloat(addon.price) * (addon.quantity || 1)
                              ).toFixed(2)}
                            </Text>
                          </View>
                        ))}
                        <Text style={styles.addonTotal}>
                          Add-ons total: $
                          {calculateAddonTotal(item.addOns).toFixed(2)}
                        </Text>
                      </View>
                    )}

                    <Text style={styles.itemPrice}>
                      Total: ${item.totalPrice.toFixed(2)}
                    </Text>

                    {item?.special_instructions && (
                      <Text numberOfLines={2} style={styles.inss}>
                        Notes: {item.special_instructions}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            )}
            renderHiddenItem={renderHiddenItem}
            rightOpenValue={-75}
            disableRightSwipe
            keyExtractor={(item, index) => `${item.productId}-${index}`}
            showsVerticalScrollIndicator={false}
          />
        </View>

        <TouchableOpacity
          style={styles.addMoreButton}
          onPress={() => navigation.navigate('BottomNav', {screen: 'Home'})}>
          <Text style={styles.addMoreButtonText}>Add more menu items</Text>
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <View style={styles.subtotalContainer}>
            <Text style={styles.subtotalText}>Sub-Total</Text>
            <Text style={styles.subtotalText}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.subtotalContainer}>
            <Text style={styles.subtotalText}>
              Tax ({selectedRestaurant1?.Tax}%)
            </Text>
            <Text style={styles.subtotalText}>${taxAmount.toFixed(2)}</Text>
          </View>

          <View style={styles.subtotalContainer}>
            <Text style={styles.subtotalText}>
              Tip {tipPercentage > 0 ? `(${tipPercentage}%)` : ''}
            </Text>
            <Text style={styles.subtotalText}>${tipAmount}</Text>
          </View>

          {orderMethod === 'delivery' && (
            <View style={styles.subtotalContainer}>
              <Text style={styles.subtotalText}>Delivery Fee</Text>
              <Text style={styles.subtotalText}>
                ${deliveryCharge.toFixed(2)}
              </Text>
            </View>
          )}

          {/* {isSwitchOn && (
            <View style={styles.subtotalContainer}>
              <Text style={styles.subtotalText}>Reward Discount</Text>
              <Text style={styles.subtotalText}>
                -${dollarEquivalent.toFixed(2)}
              </Text>
            </View>
          )} */}
        </View>

        {/* Rewards toggle */}
        {/* {dollarEquivalent > 0 && (
          <View style={styles.rewardsContainer}>
            <Text style={styles.rewardsText}>Use rewards ($5 max)</Text>
            <Switch
              value={isSwitchOn}
              onValueChange={toggleSwitch}
              trackColor={{false: '#d3d3d3', true: '#FBBD10'}}
              thumbColor={isSwitchOn ? '#fff' : '#fff'}
            />
          </View>
        )} */}

        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>Total</Text>
          <Text style={styles.totalText}>${totalAmount.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            setTipModalVisible(true);
          }}
          style={{
            width: wp(80),
            alignSelf: 'center',
            backgroundColor: '#f9f9f9',
            height: wp(10),
            borderRadius: 30,
            elevation: 2,
            shadowColor: 'black',
            shadowRadius: 10,
            shadowOffset: {height: 2, width: 2},
            shadowOpacity: 0.3,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(3),
          }}>
          <Text style={{fontSize: 14, fontWeight: '700', color: 'black'}}>
            Add a Tip
          </Text>

          <AntDesign name="pluscircle" size={22} color="#FBBD10" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.completeOrderButton}
          onPress={() => {
            if (restaurantDetail?.status == 0) {
              Toast.show({
                type: 'error',
                text1: 'Closed!',
                text2: 'The reataurent is Currently Closed!',
              });
            } else {
              openReviewModal();
            }
          }}>
          <Text style={styles.completeOrderButtonText}>Place Order</Text>
        </TouchableOpacity>

        <Modal
          visible={isReviewModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={closeReviewModal}>
          <View style={[styles.modalContainer, {marginTop: top}]}>
            <View style={styles.reviewModalContent}>
              <Text style={styles.reviewHeading}>Final Review Of Order</Text>
              <Text style={styles.reviewSubText}>
                Address: {selectedRestaurant1?.location}
              </Text>
              <Text style={styles.reviewSubText}>
                Order Type: {orderMethod === 'delivery' ? 'Delivery' : 'Pickup'}
              </Text>
              <Text style={styles.reviewShopName}>Pizzeria Limone</Text>

              <ScrollView
                style={styles.reviewItemsContainer}
                showsVerticalScrollIndicator={false}>
                {cartItems.map((item, index) => (
                  <View key={index} style={[styles.reviewItem, styles.shadow]}>
                    <Image
                      source={{uri: item.image}}
                      style={styles.reviewItemImage}
                    />
                    <View style={styles.reviewItemDetails}>
                      <Text style={styles.reviewItemName}>
                        {item.name} x{item.quantity}
                      </Text>

                      {/* Show addons in review modal too */}

                      {item.addOns && item.addOns.length > 0 && (
                        <View style={[styles.addonsContainer, {width: wp(50)}]}>
                          <Text style={styles.addonsTitle}>Add-ons:</Text>
                          {item.addOns.map((addon, idx) => (
                            <View key={idx} style={styles.addonItem}>
                              <Text style={styles.addonName} numberOfLines={1}>
                                • {addon.extra}
                              </Text>
                              <Text style={styles.addonPrice}>
                                ${parseFloat(addon.price).toFixed(2)}
                              </Text>
                            </View>
                          ))}
                          <Text style={styles.addonTotal}>
                            Add-ons total: $
                            {calculateAddonTotal(item.addOns).toFixed(2)}
                          </Text>
                        </View>
                      )}

                      <Text style={styles.reviewItemPrice}>
                        ${item.totalPrice.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                ))}

                {/* Order summary in review */}
                <View style={styles.reviewSummaryContainer}>
                  <View style={styles.reviewSummaryRow}>
                    <Text style={styles.reviewSummaryLabel}>Subtotal:</Text>
                    <Text style={styles.reviewSummaryValue}>
                      ${subtotal.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.reviewSummaryRow}>
                    <Text style={styles.reviewSummaryLabel}>
                      Tax ({selectedRestaurant1?.Tax}%)
                    </Text>
                    <Text style={styles.reviewSummaryValue}>
                      ${taxAmount.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.reviewSummaryRow}>
                    <Text style={styles.reviewSummaryLabel}>
                      Tip {tipPercentage > 0 ? `(${tipPercentage}%)` : ''}
                    </Text>
                    <Text style={styles.reviewSummaryValue}>${tipAmount}</Text>
                  </View>
                  {orderMethod === 'delivery' && (
                    <View style={styles.reviewSummaryRow}>
                      <Text style={styles.reviewSummaryLabel}>
                        Delivery Fee:
                      </Text>
                      <Text style={styles.reviewSummaryValue}>
                        ${deliveryCharge.toFixed(2)}
                      </Text>
                    </View>
                  )}

                  {isSwitchOn && (
                    <View style={styles.reviewSummaryRow}>
                      <Text style={styles.reviewSummaryLabel}>
                        Reward Discount:
                      </Text>
                      <Text style={styles.reviewSummaryValue}>
                        -${dollarEquivalent.toFixed(2)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.reviewSummaryTotal}>
                    <Text style={styles.reviewSummaryTotalLabel}>Total:</Text>
                    <Text style={styles.reviewSummaryTotalValue}>
                      ${totalAmount.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </ScrollView>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.proceedButton]}
                  onPress={handleCompleteOrder}>
                  <Text style={styles.proceedButtonText}>Confirm</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={closeReviewModal}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>

      <Modal
        visible={isTipModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setTipModalVisible(false)}>
        <View style={[styles.modalContainer, {marginTop: top}]}>
          <View style={styles.tipModalContent}>
            <Text style={styles.tipHeading}>Add Tip</Text>
            <TouchableOpacity
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                zIndex: 1,
              }}
              onPress={() => setTipModalVisible(false)}>
              <AntDesign name="close" size={24} color="black" />
            </TouchableOpacity>
            {/* Percentage Buttons */}
            <View style={styles.tipAmountContainer}>
              {[5, 10, 15, 18, 20, 25].map(percentage => (
                <TouchableOpacity
                  key={percentage}
                  style={[
                    styles.tipAmountButton,
                    tipPercentage === percentage && styles.selectedTipButton,
                  ]}
                  onPress={() => {
                    setTipPercentage(percentage); // Set the selected percentage
                    const tipValue = ((subtotal * percentage) / 100).toFixed(2);
                    setTipAmount(parseFloat(tipValue)); // Calculate tip as percentage
                  }}>
                  <Text
                    style={[
                      styles.tipAmountText,
                      tipPercentage === percentage && styles.selectedTipText,
                    ]}>
                    {percentage}%
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Custom Tip Input (Dollar Amount) */}
            <TextInput
              style={styles.tipInput}
              placeholder="Enter tip amount ($)"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={tipPercentage === 0 ? tipAmount : ''} // Show dollar amount only if not percentage-based
              onChangeText={text => {
                const dollarAmount = parseFloat(text);
                if (!isNaN(dollarAmount)) {
                  setTipAmount(dollarAmount); // Set as dollar amount
                  setTipPercentage(0); // Reset percentage since this is a custom dollar amount
                } else {
                  setTipAmount(0); // Reset to 0 if invalid input
                  setTipPercentage(0);
                }
              }}
            />

            {/* Display Current Tip */}
            <Text style={styles.tipDisplay}>
              Tip: ${tipAmount.toFixed(2)}{' '}
              {tipPercentage > 0 ? `(${tipPercentage}%)` : ''}
            </Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.proceedButton,
                  {borderRadius: 30},
                ]}
                onPress={() => {
                  setTipModalVisible(false); // Close modal
                }}>
                <Text style={styles.proceedButtonText}>Add Tip</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  cartItemsContainer: {
    marginTop: 10,
  },
  cartItem: {
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'white',
    width: wp(85),
    minHeight: wp(28),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(2),
    paddingVertical: wp(3),
    elevation: 2,
    alignSelf: 'center',
    marginVertical: wp(2),
    borderRadius: 12,
  },
  backimage: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(100),
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    elevation: 1,
  },
  itemImage: {
    width: wp(19.5),
    height: wp(19.5),
    borderRadius: 100,
  },
  itemName: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#231F20',
  },
  itemBasePrice: {
    fontSize: 12,
    fontFamily: 'Helvetica-Regular',
    color: '#626262',
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#FBBD10',
    marginTop: 4,
  },
  inss: {
    fontSize: 12,
    fontFamily: 'Helvetica-Regular',
    color: 'gray',
    marginTop: wp(1),
    width: wp(60),
  },
  addonsContainer: {
    marginTop: 4,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    padding: 4,
    width: wp(56),
  },
  addonsTitle: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: '#454545',
  },
  addonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  addonName: {
    fontSize: 11,
    fontFamily: 'Helvetica-Regular',
    color: '#626262',
    maxWidth: wp(42),
  },
  addonPrice: {
    fontSize: 11,
    fontFamily: 'Helvetica-Regular',
    color: '#626262',
  },
  addonTotal: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#454545',
    marginTop: 2,
    textAlign: 'right',
  },
  addMoreButton: {
    width: width * 0.8,
    alignSelf: 'center',
    borderColor: '#FBBD10',
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 15,
    marginVertical: 10,
    backgroundColor: 'transparent',
  },
  addMoreButtonText: {
    color: '#FBBD10',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
  },
  infoContainer: {
    flex: 1,
    borderBottomWidth: 1,
    borderColor: '#E7E7E7',
    marginVertical: 20,
  },
  subtotalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: width * 0.8,
    alignSelf: 'center',
    marginVertical: 10,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: width * 0.8,
    alignSelf: 'center',
    marginBottom: 20,
  },
  subtotalText: {
    fontSize: 14,
    color: '#231F20',
    fontFamily: 'Helvetica',
  },
  totalText: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  rewardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: width * 0.8,
    alignSelf: 'center',
    marginBottom: 15,
    paddingVertical: 10,
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  rewardsText: {
    fontSize: 14,
    color: '#231F20',
    fontFamily: 'Helvetica-Bold',
  },
  completeOrderButton: {
    width: width * 0.8,
    alignSelf: 'center',
    backgroundColor: '#000',
    borderColor: '#FBBD10',
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 15,
    marginTop: '10%',
    marginBottom: 30,
  },
  completeOrderButtonText: {
    color: '#FFF',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  reviewModalContent: {
    width: width * 0.9,
    height: height * 0.8,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewHeading: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#1A1E25',
    marginBottom: 8,
  },
  reviewSubText: {
    fontSize: 14,
    color: '#454752',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 5,
  },
  reviewShopName: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    marginVertical: 8,
    color: '#868686',
  },
  reviewItemsContainer: {
    width: '100%',
    maxHeight: '65%',
    marginVertical: 10,
  },
  reviewItem: {
    width: '95%',
    flexDirection: 'row',
    minHeight: 70,
    backgroundColor: '#fff',
    marginBottom: 10,
    borderRadius: 15,
    padding: 10,
    alignSelf: 'center',
    alignItems: 'center',
  },
  reviewItemImage: {
    width: 60,
    height: 60,
    borderRadius: 50,
    // resizeMode: 'contain',
    marginRight: 10,
    borderWidth: 0.5,
    borderColor: '#787777',
  },
  reviewItemDetails: {
    flex: 1,
  },
  reviewItemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#231F20',
  },
  reviewItemAddons: {
    fontSize: 12,
    color: '#626262',
    marginTop: 2,
  },
  reviewItemPrice: {
    fontSize: 13,
    fontFamily: 'Helvetica-Bold',
    color: '#FBBD10',
    marginTop: 2,
  },
  reviewSummaryContainer: {
    width: '95%',
    backgroundColor: '#f9f9f9',
    borderRadius: 15,
    padding: 15,
    marginVertical: 10,
    alignSelf: 'center',
  },
  reviewSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  reviewSummaryLabel: {
    fontSize: 14,
    fontFamily: 'Helvetica-Regular',
    color: '#454545',
  },
  reviewSummaryValue: {
    fontSize: 14,
    fontFamily: 'Helvetica-Regular',
    color: '#454545',
  },
  reviewSummaryTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    marginTop: 10,
    paddingTop: 10,
  },
  reviewSummaryTotalLabel: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#231F20',
  },
  reviewSummaryTotalValue: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#231F20',
  },
  deleteButton: {
    flexDirection: 'row',
    width: wp(80),
    alignSelf: 'center',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: wp(20),
    marginVertical: wp(2),
  },
  deleteIcon: {
    width: wp(10),
    height: wp(10),
    resizeMode: 'contain',
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
  },
  proceedButton: {
    backgroundColor: '#000',
    borderTopStartRadius: 30,
    borderBottomStartRadius: 30,
  },
  proceedButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderColor: '#000',
    borderWidth: 1,
    borderTopEndRadius: 30,
    borderBottomEndRadius: 30,
  },
  cancelButtonText: {
    color: '#000',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
  },
  tipModalContent: {
    width: width * 0.9,
    height: height * 0.5,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tipHeading: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#1A1E25',
    marginBottom: 8,
  },

  tipAmountContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginHorizontal: 20,
  },
  tipAmountButton: {
    paddingHorizontal: wp(6),
    backgroundColor: '#FBBD10',
    marginHorizontal: 10,
    marginVertical: 5,
    paddingVertical: 5,
    borderRadius: 10,
  },
  selectedTipButton: {
    backgroundColor: '#000',
  },
  tipAmountText: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#FFF',
  },
  selectedTipText: {
    color: '#FBBD10',
  },
  tipInput: {
    width: '80%',
    height: 40,
    borderColor: '#000',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    marginVertical: 10,
    color: 'black',
    fontFamily: 'Helvetica',
  },
  tipDisplay: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#231F20',
    marginBottom: 10,
  },
});
