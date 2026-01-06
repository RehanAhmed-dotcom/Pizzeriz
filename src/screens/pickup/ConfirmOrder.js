import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
  ScrollView,
  TextInput,
  Keyboard,
} from 'react-native';
import Header from '../../components/Header';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {useNavigation} from '@react-navigation/native';
const {width, height} = Dimensions.get('window');
import {SwipeListView} from 'react-native-swipe-list-view';
import {useSelector, useDispatch} from 'react-redux';
import {removeItem, updateItemQuantity} from '../../redux/pickupSlice';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AllGetAPI} from '../../api/Api';
import AntDesign from 'react-native-vector-icons/AntDesign';
export default function ConfirmOrder({route}) {
  const dispatch = useDispatch();
  const cartItems = useSelector(state => state.pickup.items);
  console.log('cartItems car tItem', JSON.stringify(cartItems));
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const toggleSwitch = () => setIsSwitchOn(!isSwitchOn);
  const [tipPercentage, setTipPercentage] = useState(0);
  const [tipAmount, setTipAmount] = useState(0);
  const [isTipModalVisible, setTipModalVisible] = useState(false);
  const {name, location, id} = route.params;
  const item = route?.params?.item;
  const navigation = useNavigation();
  const [isConfirmModalVisible, setConfirmModalVisible] = useState(false);
  const [isReviewModalVisible, setReviewModalVisible] = useState(false);
  const [trewardsData, settrewardsData] = useState('');
  const [isSwitchOn, setIsSwitchOn] = useState(false);
  const selectedRestaurant1 = useSelector(
    state => state?.user?.selectedRestaurant,
  );
  const [dollarEquivalent, setDollarEquivalent] = useState(0);
  // console.log(address);

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.totalPrice,
    0,
  );
  const taxAmount =
    parseFloat(totalAmount?.toFixed(2)) * (parseFloat(item?.Tax) / 100);
  console.log('taxAmount', taxAmount);

  // Calculate tip amount based on percentage
  useEffect(() => {
    const calculatedTip =
      (tipPercentage / 100) * parseFloat(totalAmount?.toFixed(2));
    setTipAmount(calculatedTip);
  }, [tipPercentage, totalAmount]);

  const total = parseFloat(totalAmount?.toFixed(2)) + taxAmount + tipAmount;

  const openConfirmModal = () => setConfirmModalVisible(true);
  const closeConfirmModal = () => setConfirmModalVisible(false);
  const openReviewModal = () => {
    closeConfirmModal();
    setReviewModalVisible(true);
  };
  const closeReviewModal = () => setReviewModalVisible(false);

  const handleDelete = id => {
    console.log(id);
    dispatch(removeItem(id));
  };

  const handleAmountChange = (id, change) => {
    dispatch(updateItemQuantity({id, change}));
  };
  const _getRewardApi = () => {
    AllGetAPI({url: 'getRewards', Token: apiToken})
      .then(res => {
        console.log('response of all check-user api', res);
        if (res.status === 'success') {
          settrewardsData(res.t_points);
          const equivalent = (res.t_points / res.conversion_rate) * 1;
          setDollarEquivalent(equivalent);

          console.log('response of reward api-------------', res);
          console.log('Dollar equivalent:', equivalent);
        } else {
          console.log('errrrror', res);
        }
      })
      .catch(err => {
        console.log('API error', err);
      });
  };
  useEffect(() => {
    _getRewardApi();
  }, []);
  const calculateAddonTotal = addons => {
    return addons.reduce(
      (total, addon) => total + parseFloat(addon.price) * addon.quantity,
      0,
    );
  };
  const renderCartItem = ({item}) => {
    console.log('Cart item in ConfirmOrder:', JSON.stringify(item)); // Debug log
    return (
      <View style={styles.cartItem}>
        <Image
          source={{uri: item?.images[0]?.image}}
          style={styles.itemImage}
        />
        <View style={[styles.itemDetails]}>
          <Text numberOfLines={4} style={styles.itemDescription}>
            {item?.description}
          </Text>

          {item?.add_ons && item?.add_ons?.length > 0 && (
            <View style={styles.addonsContainer}>
              <Text style={styles.addonsTitle}>Add-ons:</Text>
              {item?.add_ons.map((addon, idx) => (
                <View key={idx} style={styles.addonItem}>
                  <Text style={styles.addonName} numberOfLines={1}>
                    • {addon.extra} (x{addon.quantity || 1})
                  </Text>
                  <Text style={styles.addonPrice}>
                    $
                    {(parseFloat(addon.price) * (addon.quantity || 1)).toFixed(
                      2,
                    )}
                  </Text>
                </View>
              ))}
              <Text style={styles.addonTotal}>
                Add-ons total: ${calculateAddonTotal(item.add_ons).toFixed(2)}
              </Text>
            </View>
          )}

          <Text
            numberOfLines={4}
            style={[styles.itemDescription, {color: 'black'}]}>
            <Text style={{fontWeight: 'bold'}}>Price: </Text>
            {item?.totalPrice.toFixed(2)}
          </Text>

          <View style={[styles.itemHeader, {marginTop: 3}]}>
            <Text style={styles.itemName}>{item?.iname}</Text>
            <View style={styles.amountView}>
              <TouchableOpacity
                onPress={() => handleAmountChange(item?.id, -1)}>
                <Text style={styles.amountIcon}>-</Text>
              </TouchableOpacity>
              <Text style={styles.amountText}>{item?.quantity}</Text>
              <TouchableOpacity onPress={() => handleAmountChange(item?.id, 1)}>
                <Text style={styles.amountIcon}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderHiddenItem = ({item}) => (
    <View style={styles.deleteButton}>
      <TouchableOpacity onPress={() => handleDelete(item.id)}>
        <Image
          source={require('../../assets/icons/Delete.png')}
          style={styles.deleteIcon}
        />
      </TouchableOpacity>
    </View>
  );
  const {top} = useSafeAreaInsets();

  if (!cartItems || cartItems.length === 0) {
    return (
      <View style={{flex: 1, marginTop: top}}>
        <Header title={'Cart'} backButton />
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
          <Text style={{fontFamily: 'Helvetica-Bold', color: '#000'}}>
            Cart is empty
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title="Limone Lane" backButton />
      <View style={styles.content}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{name}</Text>
        </View>
        <Text style={styles.itemAddress}>{location}</Text>

        <ScrollView>
          <SwipeListView
            data={cartItems}
            renderItem={renderCartItem}
            renderHiddenItem={renderHiddenItem}
            rightOpenValue={-75}
            disableRightSwipe
            keyExtractor={item => item?.id}
            showsVerticalScrollIndicator={false}
          />
          {/* <View style={{marginBottom: wp(30)}}></View> */}
        </ScrollView>
      </View>

      <View
        style={{
          paddingVertical: wp(5),
          backgroundColor: 'white',
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp(10),
            paddingBottom: wp(4),
          }}>
          <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
            Total:
          </Text>
          <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
            ${totalAmount ? totalAmount.toFixed(2) : ''}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp(10),
            paddingBottom: wp(4),
          }}>
          <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
            Tax({item.Tax}%):
          </Text>
          <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
            ${taxAmount.toFixed(2)}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp(10),
            paddingBottom: wp(4),
          }}>
          <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
            Tip{tipPercentage ? `(${tipPercentage}%)` : ''}:
          </Text>
          <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
            ${tipAmount.toFixed(2)}
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: wp(10),
            paddingBottom: wp(4),
          }}>
          <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
            Total Amount:
          </Text>
          <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
            ${total.toFixed(2)}
          </Text>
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
            marginBottom: 10,
          }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: '700',
              color: 'black',
            }}>
            {tipPercentage > 0 ? `Tip: ${tipPercentage}%` : 'Add a Tip'}
          </Text>

          <AntDesign name="pluscircle" size={22} color="#FBBD10" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.completeButton}
          onPress={() => {
            setReviewModalVisible(true);
          }}>
          <Text style={styles.completeButtonText}>Place Order</Text>
        </TouchableOpacity>
      </View>
      <Modal
        visible={isReviewModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={closeReviewModal}>
        <View style={[styles.modalContainer, {marginTop: top}]}>
          <View style={styles.reviewModalContent}>
            <Text style={styles.reviewHeading}>Final Review Of Order</Text>
            <Text style={styles.reviewSubText}>
              {selectedRestaurant1?.location}
            </Text>
            <Text style={styles.reviewShopName}>Pizzeria Limone</Text>
            <ScrollView
              style={styles.reviewItemsContainer}
              indicatorStyle="white">
              {cartItems.map(item => (
                <View key={item?.id} style={styles.reviewItem}>
                  <Image
                    source={{uri: item?.images[0]?.image}}
                    style={styles.reviewItemImage}
                  />
                  <View style={styles.reviewItemDetails}>
                    <Text style={styles.reviewItemName}>{item?.iname}</Text>
                    <Text style={styles.reviewItemDescription}>
                      Delicious and freshly made {item?.name}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: wp(10),
                paddingBottom: wp(2),
                width: wp(90),
              }}>
              <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
                Total:
              </Text>
              <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
                ${totalAmount ? totalAmount.toFixed(2) : ''}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: wp(10),
                paddingBottom: wp(2),
                width: wp(90),
              }}>
              <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
                Tax({item.Tax}%):
              </Text>
              <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
                ${taxAmount.toFixed(2)}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: wp(10),
                paddingBottom: wp(2),
                width: wp(90),
              }}>
              <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
                Tip{tipPercentage ? `(${tipPercentage}%)` : ''}:
              </Text>
              <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
                ${tipAmount.toFixed(2)}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: wp(10),
                paddingBottom: wp(2),
                width: wp(90),
              }}>
              <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
                Total Amount:
              </Text>
              <Text style={{fontSize: 14, fontWeight: 'bold', color: 'black'}}>
                ${total.toFixed(2)}
              </Text>
            </View>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.proceedButton]}
                onPress={() => {
                  setReviewModalVisible(false);
                  navigation.navigate('DateTime', {
                    name,
                    location,
                    id,
                    isSwitchOn: isSwitchOn,
                    item: item,
                    tip: tipAmount,
                    tax: taxAmount,
                  });
                }}>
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

      <Modal
        visible={isTipModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setTipModalVisible(false);
        }}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
          }}
          style={[styles.modalContainer, {marginTop: top}]}>
          <View style={styles.tipModalContent}>
            <Text style={styles.tipHeading}>Add Tip</Text>
            <TouchableOpacity
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                zIndex: 1,
              }}
              onPress={() => {
                setTipModalVisible(false);
              }}>
              <AntDesign name="close" size={24} color="black" />
            </TouchableOpacity>
            {/* Percentage Buttons */}
            <View style={styles.tipAmountContainer}>
              {[5, 10, 15, 18, 20, 25].map(percent => (
                <TouchableOpacity
                  key={percent}
                  style={[
                    styles.tipAmountButton,
                    tipPercentage === percent && styles.selectedTipButton,
                  ]}
                  onPress={() => {
                    setTipPercentage(percent);
                    const tipValue = ((totalAmount * percent) / 100).toFixed(2);
                    setTipAmount(parseFloat(tipValue));
                  }}>
                  <Text
                    style={[
                      styles.tipAmountText,
                      tipPercentage === percent && styles.selectedTipText,
                    ]}>
                    {percent}%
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
              value={tipPercentage === 0 ? tipAmount : ''}
              onChangeText={text => {
                const dollarAmount = parseFloat(text);
                if (!isNaN(dollarAmount)) {
                  setTipAmount(dollarAmount);
                  setTipPercentage(0);
                } else {
                  setTipAmount(0);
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
                  setTipModalVisible(false);
                }}>
                <Text style={styles.proceedButtonText}>Add Tip</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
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

  itemName: {
    fontSize: 17,
    fontFamily: 'Helvetica-Bold',
    maxWidth: '60%',
    color: '#000',
  },
  heartIcon: {
    width: wp(5),
    height: wp(5),
    resizeMode: 'contain',
  },
  itemAddress: {
    fontSize: 14,
    color: '#000',
    marginBottom: 20,
    fontFamily: 'Helvetica',
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 20,
    marginTop: 10,
    marginBottom: 10,
    marginHorizontal: 5,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemImage: {
    width: wp(20),
    height: wp(20),
    borderRadius: 10,
    marginRight: 10,
    resizeMode: 'cover',
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountView: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFCD00',
    borderRadius: 20,
    paddingVertical: 1,
  },
  amountIcon: {
    fontSize: 15,
    color: '#fff',
    paddingHorizontal: 10,
    resizeMode: 'contain',
  },
  amountText: {
    fontSize: 14,
    marginHorizontal: 5,
    color: '#fff',
    fontFamily: 'Helvetica',
  },
  itemDescription: {
    fontSize: 12,
    color: '#7D7F88',
    fontFamily: 'Helvetica',
    lineHeight: 18,
  },
  deleteButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    height: '90%',
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    width: wp(10),
    // backgroundColor: '#FF4B4B',
    borderRadius: 10,
    right: 25,
  },
  deleteIcon: {
    width: wp(10),
    height: wp(10),
    resizeMode: 'contain',
  },
  totalContainer: {
    backgroundColor: '#000',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFCD00',
    padding: 15,
    marginTop: 20,
    position: 'absolute',
    bottom: '15%',
    left: '5%',
    right: '5%',
  },
  totalRow: {
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  totalText: {
    fontSize: 14,
    color: '#fff',
    fontFamily: 'Helvetica',
  },
  totalTotal: {
    fontSize: 18,
    color: '#fff',
    marginTop: 10,
    fontFamily: 'Helvetica-Bold',
  },
  completeButton: {
    width: '80%',
    alignSelf: 'center',
    backgroundColor: '#000',
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 1,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeButtonText: {
    fontFamily: 'Helvetica-Bold',
    color: '#fff',
    fontSize: 16,
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  reviewModalContent: {
    width: width * 0.9,
    height: height * 0.7,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewHeading: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#1A1E25',
    marginBottom: 10,
  },
  reviewSubText: {
    fontSize: 16,
    color: '#454752',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 10,
  },
  reviewShopName: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    marginBottom: '5%',
    color: '#868686',
  },
  reviewItemsContainer: {
    width: '100%',
    maxHeight: '60%',
  },
  reviewItem: {
    flex: 1,
    flexDirection: 'row',
    height: 70,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 15,
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    margin: 10,
    alignItems: 'center',
  },
  reviewItemImage: {
    width: 50,
    height: 50,
    borderRadius: 50,
    resizeMode: 'cover',
    marginRight: 10,
  },
  reviewItemDetails: {
    flex: 1,
  },
  reviewItemName: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#231F20',
  },
  reviewItemDescription: {
    fontSize: 10,
    color: '#9C9C9C',
    fontFamily: 'Helvetica',
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    borderRadius: 30,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  proceedButton: {
    backgroundColor: '#000',
    borderTopStartRadius: 30,
    borderBottomStartRadius: 30,
  },
  proceedButtonText: {
    color: '#FFF',
    fontSize: 12,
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
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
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
    color: '#000',
    fontFamily: 'Helvetica-Bold',
    fontSize: 14,
  },
  selectedTipText: {
    color: '#FFF',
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
