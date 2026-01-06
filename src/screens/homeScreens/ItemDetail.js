import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  ImageBackground,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import Header from '../../components/Header';
import {
  widthPercentageToDP,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import Carousel, {Pagination} from 'react-native-snap-carousel';
import {Dropdown} from 'react-native-element-dropdown';
import {useNavigation} from '@react-navigation/native';
import {useSelector, useDispatch} from 'react-redux';
import {addToCart, removeFromCart, updateQuantity} from '../../redux/cartSlice';
import axios from 'axios';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import AntDesign from 'react-native-vector-icons/AntDesign';

const {width} = Dimensions.get('window');

function ItemDetail({route}) {
  const cart = useSelector(state => state.cart.items);
  const [activeSlide, setActiveSlide] = useState(0);
  const [dropdownValue, setDropdownValue] = useState('1');
  const [modalVisible, setModalVisible] = useState(false);
  const [itemData, setItemData] = useState(null);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const orderMethod = useSelector(state => state.user.orderMethod); // Assuming orderMethod is in user slice
  const [specialInstructions, setSpecialInstructions] = useState('');

  const navigation = useNavigation();
  const dispatch = useDispatch();
  const api_token = useSelector(state => state?.user?.user?.api_token);
  const {item} = route.params;
  console.log('item', item);

  const id = item.id;

  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        const response = await axios.post(
          'https://pizzerialimoneapp.com/api/getPrice',
          {id},
          {
            headers: {
              Authorization: `Bearer ${api_token}`,
            },
          },
        );
        // console.log(response);

        setItemData(response.data.items[0]);
      } catch (error) {
        console.error('Failed to fetch item details:', error);
      }
    };

    fetchItemDetails();
  }, [id, api_token]);

  if (!itemData) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <ActivityIndicator size={'large'} color={'#FFDC00'} />
      </View>
    );
  }

  const handleAddonPress = (addon, increment = true) => {
    setSelectedAddOns(prevAddOns => {
      const existingAddon = prevAddOns.find(a => a.id === addon.id);
      if (existingAddon) {
        if (increment) {
          return prevAddOns.map(a =>
            a.id === addon.id ? {...a, quantity: a.quantity + 1} : a,
          );
        } else if (existingAddon.quantity > 1) {
          return prevAddOns.map(a =>
            a.id === addon.id ? {...a, quantity: a.quantity - 1} : a,
          );
        } else {
          return prevAddOns.filter(a => a.id !== addon.id);
        }
      } else {
        return [...prevAddOns, {...addon, quantity: 1}];
      }
    });
  };

  const handleQuantityChange = value => {
    setQuantity(parseInt(value));
  };

  const handleAddItems = () => {
    setModalVisible(false);
  };

  const handleAddToCart = () => {
    const validAddOns = selectedAddOns.filter(addon => addon !== undefined);
    dispatch(
      addToCart({
        productId: id,
        name: itemData.iname,
        price: itemData.price,
        image: itemData.images[0]?.image,
        addOns: validAddOns, // Now includes quantity
        quantity,
        special_instructions: specialInstructions,
        isFromReward: '0',
      }),
    );
    Toast.show({
      type: 'success',
      text1: 'Item added',
      text2: 'Item added to cart',
    });
    navigation.goBack();
  };

  const carouselItems =
    itemData?.images?.map(image => ({
      imageUrl: `${image.image}`,
    })) || [];

  const renderCarouselItem = ({item}) => (
    <View style={styles.carouselItem}>
      <Image source={{uri: item.imageUrl}} style={styles.carouselImage} />
    </View>
  );

  const renderPagination = () => {
    return (
      <Pagination
        dotsLength={carouselItems.length}
        activeDotIndex={activeSlide}
        containerStyle={styles.paginationContainer}
        dotStyle={styles.activeDotStyle}
        inactiveDotStyle={styles.inactiveDotStyle}
        inactiveDotOpacity={0.4}
        inactiveDotScale={0.6}
      />
    );
  };
  const {top} = useSafeAreaInsets();

  return (
    <ScrollView style={[styles.container, {marginTop: top}]}>
      <View style={styles.content}>
        <Header title={'Item Detail'} backButton />
        <View style={styles.carouselContainer}>
          {carouselItems.length > 0 && (
            <Carousel
              layout={'default'}
              data={carouselItems}
              renderItem={renderCarouselItem}
              sliderWidth={wp(100)}
              itemWidth={wp(100)}
              autoplay={true}
              onSnapToItem={index => setActiveSlide(index)}
            />
          )}
          {renderPagination()}
        </View>
        <Text style={styles.itemName}>{itemData?.iname}</Text>
        <Text style={styles.itemPrice}>${itemData?.price}</Text>
        <View style={styles.detailsContainer}>
          <Text style={styles.fakeAddress} numberOfLines={4}>
            {itemData?.description}
          </Text>
        </View>

        {/* ADDED: Quantity Selector on main screen */}
        <View style={styles.mainQuantityContainer1}>
          <Text style={styles.quantityLabel1}>Select Quantity</Text>
          <View style={styles.quantityControls1}>
            <TouchableOpacity
              onPress={() => setQuantity(prev => Math.max(1, prev - 1))}
              style={styles.quantityButton1}>
              <Image
                source={require('../../assets/icons/Minus.png')}
                style={styles.quantityIcon1}
              />
            </TouchableOpacity>
            <Text style={styles.quantityText1}>{quantity}</Text>
            <TouchableOpacity
              onPress={() => setQuantity(prev => prev + 1)}
              style={styles.quantityButton1}>
              <Image
                source={require('../../assets/icons/Add.png')}
                style={styles.quantityIcon1}
              />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={{
            borderBottomColor: '#000',
            borderBottomWidth: 1,
            marginVertical: 10,
          }}>
          <Text style={styles.addMore}>Modify Items</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}>
          <Text style={styles.addToCartText}>Add to cart</Text>
        </TouchableOpacity>
      </View>
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={{flex: 1}}>
          <View style={styles.modalContainer}>
            <View style={styles.modalWrapper}>
              <View style={styles.modalContent}>
                {/* Header Image */}
                <ScrollView>
                  <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{flex: 1}}>
                    <ImageBackground
                      source={{uri: `${itemData?.images[0]?.image}`}}
                      style={styles.modalImage}>
                      <TouchableOpacity
                        style={styles.modalCross}
                        onPress={() => setModalVisible(false)}>
                        <AntDesign name={'close'} color={'white'} size={20} />
                      </TouchableOpacity>
                    </ImageBackground>

                    {/* Main Content - No Outer ScrollView */}
                    <View style={styles.modalBody}>
                      <View style={{padding: 20}}>
                        <Text style={styles.modalItemName}>
                          {itemData?.iname}
                        </Text>
                        <Text style={styles.modalPrice}>
                          ${itemData?.price}
                        </Text>

                        {/* Add-ons Section with ScrollView */}
                        <Text style={styles.modalLabel}>Add</Text>
                        <ScrollView
                          style={styles.addItemsView}
                          contentContainerStyle={styles.addItemsContent}
                          showsVerticalScrollIndicator={true}>
                          {itemData.addons?.map(addon => {
                            const selectedAddon = selectedAddOns.find(
                              a => a.id === addon.id,
                            );
                            return (
                              <View key={addon.id} style={styles.extraItem}>
                                <Text style={styles.extraItemText}>
                                  {addon.extra}
                                </Text>
                                <Text style={styles.extraItemPrice}>
                                  ${addon.price}
                                </Text>
                                <View style={styles.quantityControls}>
                                  {selectedAddon && (
                                    <TouchableOpacity
                                      onPress={() =>
                                        handleAddonPress(addon, false)
                                      }
                                      style={styles.quantityButton}>
                                      <Image
                                        source={require('../../assets/icons/Minus.png')}
                                        style={styles.quantityIcon}
                                      />
                                    </TouchableOpacity>
                                  )}

                                  <Text style={styles.quantityText}>
                                    {selectedAddon ? selectedAddon.quantity : 0}
                                  </Text>
                                  <TouchableOpacity
                                    onPress={() =>
                                      handleAddonPress(addon, true)
                                    }
                                    style={styles.quantityButton}>
                                    <Image
                                      source={require('../../assets/icons/Add.png')}
                                      style={styles.quantityIcon}
                                    />
                                  </TouchableOpacity>
                                </View>
                              </View>
                            );
                          })}
                        </ScrollView>

                        {/* Special Instructions */}
                        <Text style={[styles.modalLabel, {marginTop: 0}]}>
                          Special Instructions
                        </Text>
                        <TextInput
                          style={[
                            styles.specialInstructionsInput,
                            {textAlignVertical: 'top', paddingTop: 10},
                          ]}
                          placeholder="Enter any special instructions"
                          placeholderTextColor="#777"
                          value={specialInstructions}
                          onChangeText={text => setSpecialInstructions(text)}
                          multiline
                        />

                        {/* Add Items Button */}
                        <TouchableOpacity
                          style={styles.addItemsButton}
                          onPress={handleAddToCart}>
                          <Text style={styles.addItemsText}>Add Items</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </KeyboardAvoidingView>
                </ScrollView>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  content: {
    alignItems: 'center',
    paddingBottom: '30%',
  },
  carouselContainer: {
    height: 200, // Adjust height as needed
    width: '100%', // Ensure the carousel takes the full width
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselItem: {
    width: width, // Ensure the item takes the full width of the container
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselImage: {
    width: '100%',
    height: '100%', // Ensure the image covers the entire height of the container
    // resizeMode: 'contain',
  },
  itemName: {
    fontSize: 28,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
    color: '#000',
    marginTop: '10%',
  },
  itemPrice: {
    fontSize: 22,
    color: '#FCCE00',
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 20,
  },
  detailsContainer: {
    width: '90%',
    marginBottom: 10,
    alignItems: 'center',
  },
  addMore: {
    // marginTop: '10%',
    fontSize: 16,
    color: '#000',
    fontFamily: 'Helvetica-Bold',
    // bottom:'-10%'
  },
  fakeAddress: {
    fontSize: 16,
    color: '#231F20',
    marginBottom: 30,
    textAlign: 'center',
    maxWidth: '90%',
    lineHeight: 24,
  },
  sizeInfo: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  // ADDED: Styles for main screen quantity selector
  mainQuantityContainer: {
    width: '80%',
    marginBottom: 15,
  },
  quantityLabel: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
    marginBottom: 5,
    textAlign: 'left',
    alignSelf: 'flex-start',
  },
  mainQuantityInput: {
    borderWidth: 1,
    borderColor: '#FFCD00',
    borderRadius: 30,
    padding: 10,
    marginVertical: 5,
    width: '100%',
  },
  // END of added styles
  addToCartButton: {
    backgroundColor: '#000',
    paddingVertical: 15,
    borderRadius: 30,
    width: '80%',
    alignItems: 'center',
    margin: 'auto',
    borderWidth: 1,
    borderColor: '#FFCD00',
    position: 'absolute',
    bottom: '5%',
  },
  addToCartText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
  },
  paginationContainer: {
    backgroundColor: 'transparent',
    paddingVertical: 0,
    borderRadius: 8,
    alignSelf: 'center',
  },
  activeDotStyle: {
    width: 15,
    height: 5,
    marginTop: 10,
    borderRadius: 5,
    backgroundColor: '#FBBD10',
  },
  inactiveDotStyle: {
    width: 14,
    height: 6,
    marginTop: 10,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalWrapper: {
    width: '90%',
    maxWidth: '90%',
    borderRadius: 20,
    height: '95%', // Ensure the modal does not exceed 80% of the screen height
    // minHeight:'80%',
    overflow: 'hidden',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    height: '83%',
    flexDirection: 'column',
    borderRadius: 20,
  },
  modalBody: {
    flex: 1, // Take up remaining space
    justifyContent: 'space-between', // Distribute content evenly
  },
  modalImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  modalCross: {
    borderColor: '#FFCD00',
    borderWidth: 1,
    backgroundColor: 'black',
    alignItems: 'center',
    paddingLeft: wp(0.2),
    justifyContent: 'center',
    width: wp(10),
    height: wp(10),
    position: 'absolute',
    right: 10,
    top: 10,
    borderRadius: 30,
    zIndex: 1,
  },
  modalItemName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
    color: '#000',
  },
  modalPrice: {
    fontSize: 14,
    color: '#FCCE00',
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 10,
  },
  modalLabel: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
    // marginTop: 10,
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#FFCD00',
    borderRadius: 30,
    padding: 10,
    marginVertical: 10,
  },
  addItemsView: {
    maxHeight: wp(35), // Limit height to a reasonable size (adjust as needed)
    marginVertical: 10,
  },
  addItemsContent: {
    paddingBottom: 10, // Add padding for better spacing
  },
  addItemsButton: {
    backgroundColor: '#000',
    paddingVertical: 15,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFCD00',
    marginTop: 20, // Space above button
  },
  addItemsText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
  },
  extraItem: {
    flexDirection: 'row',
    // justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  extraItemText: {
    fontSize: 12,
    fontFamily: 'Helvetica',
    color: '#000',
  },
  extraItemPrice: {
    fontSize: 12,
    fontFamily: 'Helvetica',
    color: '#000',
    right: '25%',
    position: 'absolute',
  },
  extraItemAction: {
    width: 16,
    height: 16,
    tintColor: '#000',
    right: 0,
    position: 'absolute',
  },
  specialInstructionsInput: {
    borderColor: '#FFCD00',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    fontSize: 12,
    color: '#333',
    height: wp(20), // Fixed height for consistency
  },
  dropdownContainer: {
    maxHeight: 150,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: 0,
  },
  quantityButton: {
    padding: 5,
  },
  quantityIcon: {
    width: 16,
    height: 16,
    tintColor: '#000',
  },
  quantityText: {
    fontSize: 12,
    fontFamily: 'Helvetica',
    color: '#000',
    marginHorizontal: 5,
  },

  mainQuantityContainer1: {
    width: '80%',
    marginBottom: 15,
    alignItems: 'flex-start',
  },
  quantityLabel1: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
    marginBottom: 10,
    textAlign: 'left',
  },
  quantityControls1: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFCD00',
    borderRadius: 30,

    paddingVertical: 5,
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  quantityButton1: {
    padding: 5,
  },
  quantityIcon1: {
    width: 16,
    height: 16,
    tintColor: '#000',
  },
  quantityText1: {
    fontSize: 16,
    fontFamily: 'Helvetica',
    color: '#000',
    marginHorizontal: 15,
    minWidth: 20,
    textAlign: 'center',
  },
});

export default ItemDetail;
