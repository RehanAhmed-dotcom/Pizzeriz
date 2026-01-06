import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ImageBackground,
  ScrollView,
  Alert,
  Modal,
  ActivityIndicator,
  ToastAndroid,
  TextInput,
  SafeAreaView,
  KeyboardAvoidingView,
} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';

import Header from '../../components/Header';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import axios from 'axios';
import {useDispatch} from 'react-redux';
import {addItem} from '../../redux/pickupSlice';
import Toast from 'react-native-toast-message';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AntDesign from 'react-native-vector-icons/AntDesign';

export default function RestaurantMenu({route}) {
  const dispatch = useDispatch();
  const {id} = route.params;
  // console.log(id)
  const navigation = useNavigation();
  const [restaurant, setRestaurant] = useState(null);
  console.log('restaurantrestaurant', JSON.stringify(restaurant));
  const [selectedCategory, setSelectedCategory] = useState(null);
  console.log('selectedCategory', selectedCategory);
  const [categories, setCategories] = useState([]);
  console.log('categories', categories);
  const [menuItems, setMenuItems] = useState();
  console.log('menuItemsmenuItemsmenuItems', JSON.stringify(menuItems));
  const [filteredItems, setFilteredItems] = useState([]);
  console.log(
    'filteredItemsfilteredItemsfilteredItems',
    JSON.stringify(filteredItems),
  );
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const [is_liked, setIs_liked] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null); // Selected item
  console.log('selectedItem', JSON.stringify(selectedItem));
  const [modalVisible, setModalVisible] = useState(false); // Controls modal visibility
  const [selectedAddOns, setSelectedAddOns] = useState([]); // Track selected addons
  console.log('selectedAddOns', selectedAddOns);
  const [quantity, setQuantity] = useState(1); // Selected quantity
  const [specialInstructions, setSpecialInstructions] = useState(''); // Special instructions
  const cartItems = useSelector(state => state?.pickup?.items); // Get cart items from Redux

  // const isItemInCart = itemId => {
  //   return cartItems.some(cartItem => cartItem.id === itemId);
  // };
  // /// Function to open the modal when an item is selected
  // const handleSelect = item => {
  //   setSelectedItem(item); // Set the selected item
  //   // console.log(filteredItems);
  //   setSelectedAddOns([]); // Clear previous selections
  //   setQuantity('1'); // Reset quantity to 1
  //   setSpecialInstructions(''); // Clear any special instructions
  //   setModalVisible(true); // Show the modal
  // };

  const isItemInCart = itemId => {
    console.log('Checking itemId:', itemId);
    console.log('Current cartItems:', cartItems);
    return cartItems.some(cartItem => cartItem.id === itemId);
  };

  const handleSelect = item => {
    console.log('Selected item:------', item);
    setSelectedItem(item); // Set the selected item
    setSelectedAddOns([]); // Clear previous selections
    setQuantity('1'); // Reset quantity to 1
    setSpecialInstructions(''); // Clear any special instructions
    setModalVisible(true); // Show the modal
  };

  // Handle addon selection
  const handleAddonPress = addon => {
    setSelectedAddOns(prevAddons => {
      // Check if the addon id already exists in the selected addons list
      if (prevAddons.includes(addon.id)) {
        return prevAddons.filter(id => id !== addon.id); // Deselect addon
      } else {
        return [...prevAddons, addon]; // Select addon by id
      }
    });
  };

  // Handle quantity change
  const handleQuantityChange = value => {
    setQuantity(value);
  };

  // Handle adding the item to the cart
  const handleAddItems = () => {
    if (selectedItem) {
      const itemWithDetails = {
        ...selectedItem,
        quantity: quantity,
        add_ons: selectedAddOns.map(addon => ({
          id: addon.id,
          extra: addon.extra,
          price: addon.price,
          quantity: addon.quantity || 1, // Ensure quantity is always included
        })),
        special_instructions: specialInstructions || '',
        image:
          selectedItem?.item_images?.length > 0
            ? selectedItem.item_images[0].image
            : 'https://via.placeholder.com/150',
      };

      console.log('Item being dispatched:', JSON.stringify(itemWithDetails)); // Debug log
      dispatch(addItem(itemWithDetails));
      Toast.show({
        type: 'success',
        text1: 'Added to cart',
      });
      setModalVisible(false);
    }
  };
  useEffect(() => {
    if (restaurant) {
      setIs_liked(restaurant.is_liked); // Set is_liked after the restaurant data is fetched
    }
  }, [restaurant]); // This ensures is_liked is set after the restaurant data is fetched

  useEffect(() => {
    // Fetch restaurant data from the API using Axios
    axios
      .get(`https://pizzerialimoneapp.com/api/showrestaurant/${id}`, {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      })
      .then(response => {
        console.log(
          'response response response',
          JSON.stringify(response.data),
        );
        const data = response?.data?.restaurant;
        console.log('data on resturent menu', JSON.stringify(data));
        setRestaurant(data);
        // console.log(restaurant);
        // setIs_liked(data.is_liked);
        setCategories(data.menu);
        setMenuItems(response?.data?.menuList);
        if (data?.menu?.length > 0) {
          setSelectedCategory(data?.menu[0]?.id); // Set category to the first menu's id
        }
      })
      .catch(error => console.error('Error fetching restaurant data:', error));
  }, [id, apiToken]);

  useEffect(() => {
    // Filter menu items based on selected category and store them in filteredItems state
    if (selectedCategory !== null) {
      // Filter the menuItems array based on the selected category
      // console.log('Filtered itemsitemsitemsitems:', items);
      const filterArray = []; // Declare the array to store filtered items

      // Iterate over the filtered items and add them to filterArray
      menuItems?.forEach(item => {
        const itemMenuId = item?.itemList;
        console.log('checkmenuid', itemMenuId);
        if (itemMenuId[0]?.menu_id === selectedCategory) {
          filterArray.push(item);
        }
      });

      // Update the state with the filtered array
      setFilteredItems(filterArray);
      // Log the filtered items for debugging
    }
  }, [selectedCategory, menuItems]);

  async function handleLikeRestaurant(id) {
    try {
      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/likerestaurant',
        {restaurant_id: id},
        {
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );

      if (response && response.data.status === 'success') {
        Toast.show({
          type: 'success',
          text1: response.data.message,
        });
        setIs_liked(prev => !prev); // Toggle like state
      } else {
        Toast.show({
          type: 'error',
          text1: response.data.message,
        });
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);

      Toast.show({
        type: 'error',
        text1: 'Linking Error!',
        text2: 'Error liking restaurant. Please try again.',
      });
    }
  }
  if (!restaurant) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <ActivityIndicator size={'large'} color={'#FFDC00'} />
      </View>
    );
  }
  const {top} = useSafeAreaInsets();

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title="Limone Lane" backButton />
      <View style={styles.content}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{restaurant.name}</Text>
          <TouchableOpacity onPress={() => handleLikeRestaurant(restaurant.id)}>
            <AntDesign
              name={is_liked ? 'heart' : 'hearto'}
              color={is_liked ? '#FFCD00' : 'grey'}
              size={20}
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.itemAddress}>{restaurant.location}</Text>

        <View>
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={({item: category}) => (
              <TouchableOpacity
                onPress={() => setSelectedCategory(category.id)}>
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category.id && styles.selectedCategory,
                  ]}>
                  {category.menu_name}
                </Text>
              </TouchableOpacity>
            )}
            keyExtractor={category => category.id.toString()}
            contentContainerStyle={styles.categoryList}
          />
        </View>
        <ScrollView
          contentContainerStyle={styles.menuList}
          showsVerticalScrollIndicator={false}>
          {filteredItems?.map(category =>
            category?.itemList?.map(item => (
              <View key={item.id} style={styles.menuItem}>
                <ImageBackground
                  source={{
                    uri:
                      item?.images?.length > 0
                        ? item?.images[0]?.image
                        : restaurant.image,
                  }}
                  style={styles.menuItemImage}
                  imageStyle={styles.imageBackground}
                />
                <View style={styles.menuItemDetails}>
                  <View style={styles.menuItemHeader}>
                    <Text style={styles.menuItemName}>{item.iname}</Text>
                    <Text style={styles.menuItemPrice}>${item.price}</Text>
                  </View>
                  <Text style={styles.menuItemDescription}>
                    {item.description}
                  </Text>
                  <View style={styles.menuItemFooter}>
                    <Image
                      source={require('../../assets/img/LetterLogo.png')}
                      style={styles.logo}
                    />
                    <TouchableOpacity
                      style={styles.selectButton}
                      onPress={() => {
                        handleSelect(item);

                        console.log('iteeeeeem in toch', item);
                      }}>
                      <Text style={styles.selectButtonText}>
                        {isItemInCart(item.id) ? 'Selected' : 'Select'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )),
          )}
        </ScrollView>

        <TouchableOpacity
          style={styles.nextButton}
          onPress={() =>
            navigation.navigate('ConfirmOrder', {
              name: restaurant.name,
              location: restaurant.location,
              id: id,
              item: restaurant,
            })
          }>
          <Text style={styles.nextButtonText}>Continue</Text>
        </TouchableOpacity>
      </View>

      {/* Modal for Item Details */}
      {selectedItem && (
        <Modal
          visible={modalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}>
          {/* <SafeAreaView style={{flex: 1}}> */}
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{flex: 1}}>
            <View style={[styles.modalContainer, {marginTop: top}]}>
              <View style={styles.modalWrapper}>
                <ScrollView
                  style={styles.modalContent}
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled={true} // Enable nested scrolling for the outer ScrollView
                >
                  {/* Modal Header with Image Background */}
                  <ImageBackground
                    source={{
                      uri:
                        selectedItem?.images?.length > 0
                          ? selectedItem.images[0].image
                          : 'https://via.placeholder.com/150', // Fallback Image
                    }}
                    style={styles.modalImage}>
                    <TouchableOpacity
                      style={styles.modalCross}
                      onPress={() => setModalVisible(false)}>
                      <AntDesign name={'close'} color={'white'} size={20} />
                    </TouchableOpacity>
                  </ImageBackground>

                  {/* Modal Body */}
                  <View style={{padding: 20}}>
                    {/* Item Name */}
                    <Text style={styles.modalItemName}>
                      {selectedItem?.iname || 'Item Name'}
                    </Text>

                    {/* Item Price */}
                    <Text style={styles.modalPrice}>
                      ${selectedItem?.price || '0.00'}
                    </Text>

                    {/* Quantity Dropdown */}
                    <Text style={styles.modalLabel}>Select Quantity</Text>
                    <View style={styles.quantityControlsContainer}>
                      <TouchableOpacity
                        onPress={() =>
                          setQuantity(prev =>
                            Math.max(1, parseInt(prev) - 1).toString(),
                          )
                        }
                        style={styles.quantityButton}>
                        <Image
                          source={require('../../assets/icons/Minus.png')}
                          style={styles.quantityIcon}
                        />
                      </TouchableOpacity>
                      <Text style={styles.quantityDisplay}>{quantity}</Text>
                      <TouchableOpacity
                        onPress={() =>
                          setQuantity(prev => (parseInt(prev) + 1).toString())
                        }
                        style={styles.quantityButton}>
                        <Image
                          source={require('../../assets/icons/Add.png')}
                          style={styles.quantityIcon}
                        />
                      </TouchableOpacity>
                    </View>

                    {/* Addons Section */}
                    {selectedItem?.add_ons?.length > 0 && (
                      <>
                        <ScrollView
                          style={styles.addItemsView}
                          contentContainerStyle={styles.addItemsContent}
                          showsVerticalScrollIndicator={true}
                          nestedScrollEnabled={true}>
                          {selectedItem?.add_ons?.map(addon => {
                            const selectedAddon = selectedAddOns.find(
                              a => a.id === addon.id,
                            );
                            const addonQuantity = selectedAddon
                              ? selectedAddon.quantity
                              : 0;

                            return (
                              <View key={addon.id} style={styles.extraItem}>
                                <Text style={styles.extraItemText}>
                                  {addon.extra}
                                </Text>
                                <Text style={styles.extraItemPrice}>
                                  ${addon.price}
                                </Text>
                                <View style={styles.quantityControls}>
                                  {/* Minus Button */}

                                  {addonQuantity > 0 && (
                                    <TouchableOpacity
                                      onPress={() => {
                                        setSelectedAddOns(prev => {
                                          if (!selectedAddon) return prev;
                                          if (selectedAddon.quantity <= 1) {
                                            return prev.filter(
                                              a => a.id !== addon.id,
                                            );
                                          }
                                          // Decrease quantity
                                          return prev.map(a =>
                                            a.id === addon.id
                                              ? {
                                                  ...a,
                                                  quantity: a.quantity - 1,
                                                }
                                              : a,
                                          );
                                        });
                                      }}
                                      style={styles.quantityButton}>
                                      <Image
                                        source={require('../../assets/icons/Minus.png')}
                                        style={styles.quantityIcon}
                                      />
                                    </TouchableOpacity>
                                  )}

                                  {/* Only show quantity if > 0 */}
                                  {/* {addonQuantity > 0 && ( */}
                                  <Text style={styles.quantityText}>
                                    {addonQuantity}
                                  </Text>
                                  {/* )} */}

                                  {/* Plus Button */}
                                  <TouchableOpacity
                                    onPress={() => {
                                      setSelectedAddOns(prev => {
                                        const existing = prev.find(
                                          a => a.id === addon.id,
                                        );
                                        if (existing) {
                                          // Increase quantity
                                          return prev.map(a =>
                                            a.id === addon.id
                                              ? {
                                                  ...a,
                                                  quantity: a.quantity + 1,
                                                }
                                              : a,
                                          );
                                        } else {
                                          // Add new add-on with quantity 1
                                          return [
                                            ...prev,
                                            {...addon, quantity: 1},
                                          ];
                                        }
                                      });
                                    }}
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
                      </>
                    )}

                    {/* Special Instructions Section */}
                    <Text style={[styles.modalLabel, {marginTop: 0}]}>
                      Special Instructions
                    </Text>
                    <TextInput
                      style={[
                        styles.specialInstructionsInput,
                        {textAlignVertical: 'top', paddingTop: 10},
                      ]}
                      placeholderTextColor={'grey'}
                      placeholder="Enter any special instructions"
                      value={specialInstructions}
                      onChangeText={text => setSpecialInstructions(text)}
                      multiline
                    />

                    {/* Add Items Button */}
                    <TouchableOpacity
                      style={styles.addItemsButton}
                      onPress={handleAddItems}>
                      <Text style={styles.addItemsText}>Add Items</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={{marginBottom: 20}}></View>
                </ScrollView>
              </View>
            </View>
          </KeyboardAvoidingView>
          {/* </SafeAreaView> */}
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  heartIcon: {
    width: wp(5),
    height: wp(5),
    resizeMode: 'contain',
  },
  itemAddress: {
    fontSize: 14,
    color: '#7D7F88',
    marginBottom: 20,
    fontFamily: 'Helvetica',
  },
  categoryList: {
    marginBottom: 10,
    // backgroundColor: 'red',
  },
  categoryText: {
    fontSize: 16,
    marginRight: 15,
    color: '#7D7F88',
    fontFamily: 'helvetica',
    // backgroundColor: 'red',
  },
  selectedCategory: {
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  menuItem: {
    flexDirection: 'row',
    marginBottom: 20,
    padding: 10,
    borderRadius: 20,
    margin: 5,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  menuItemImage: {
    width: wp(30),
    height: wp(30),
    borderRadius: 10,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  imageBackground: {
    borderRadius: 10,
  },
  favourite: {
    height: wp(5),
    width: wp(5),
    margin: 5,
    resizeMode: 'contain',
  },
  menuItemDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  menuItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  menuItemName: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  menuItemPrice: {
    fontSize: 18,
    color: '#FFCD00',
    fontFamily: 'Helvetica-Bold',
  },
  menuItemDescription: {
    fontSize: 10,
    color: '#7D7F88',
    marginVertical: 5,
    fontFamily: 'Helvetica',
    lineHeight: 16,
  },
  menuItemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    width: '55%',
    height: 40,
    resizeMode: 'contain',
  },
  selectButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#FFCD00',
    borderRadius: 30,
    paddingVertical: 5,
    paddingHorizontal: 15,
  },
  selectButtonText: {
    fontSize: 12,
    color: '#231F20',
  },
  menuList: {
    paddingBottom: 80,
    marginBottom: '100%',
  },
  nextButton: {
    position: 'absolute',
    bottom: '5%',
    // left: '5%',
    // right: '5%',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 1,
    paddingVertical: 15,
    width: '90%',
    alignSelf: 'center',
  },
  nextButtonText: {
    fontFamily: 'Helvetica-Bold',
    color: '#fff',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalWrapper: {
    width: '90%',
    maxWidth: '90%',
    borderRadius: 20,
    height: '96%', // Ensure the modal does not exceed 95% of the screen height
    overflow: 'hidden',
  },
  modalContent: {
    flexGrow: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    height: '100%',
  },
  modalImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  dropdownContainer: {
    padding: 10,
    borderColor: '#FFCD00',
    borderWidth: 1,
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
    fontSize: 20,
    color: '#FCCE00',
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 10,
  },
  modalLabel: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#FFCD00',
    borderRadius: 30,
    padding: 10,
    marginVertical: 10,
  },
  addItemsView: {
    maxHeight: '30%',
    marginBottom: 20,
    // Add margin below the add-ons ScrollView
    // Adjust height to ensure it takes up most of the modal but leaves room for the button
  },
  addItemsContent: {
    paddingBottom: 30, // Add padding to ensure content is not hidden behind the button
    marginHorizontal: 10,
    paddingVertical: 10, // Add padding to ensure content is visible
  },
  addItemsButton: {
    backgroundColor: '#000',
    paddingVertical: 15,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#FFCD00',
    marginTop: 20, // Adjusted margin for spacing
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
    marginTop: wp(2.5),
    fontSize: 12,
    color: '#333',
    height: wp(20),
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
  quantityControlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFCD00',
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginVertical: 10,
    justifyContent: 'space-between',
    width: '100%', // Adjust width as needed
    alignSelf: 'center',
  },
  quantityDisplay: {
    fontSize: 16,
    fontFamily: 'Helvetica',
    color: '#000',
    marginHorizontal: 15,
    minWidth: 20,
    textAlign: 'center',
  },
});
