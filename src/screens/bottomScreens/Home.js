import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  ScrollView,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StatusBar,
  PermissionsAndroid,
  Platform,
  RefreshControl, // Import RefreshControl
} from 'react-native';
import Carousel, {Pagination} from 'react-native-snap-carousel';
import {useDispatch, useSelector} from 'react-redux';
import {fetchMenuItems} from '../../redux/menuItemsSlice';
import Header from '../../components/Header';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import messaging from '@react-native-firebase/messaging';
// Explicitly import all images with the correct path
import homeImage from '../../assets/img/Home.png';
import nextIcon from '../../assets/icons/Next.png';
import locationIcon from '../../assets/icons/Location.png';
import SplashScreen from 'react-native-splash-screen';
import axios from 'axios';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AllGetAPI} from '../../api/Api';
import SelectedItem from '../homeScreens/SelectedItem';
import Toast from 'react-native-toast-message';
import {request, check, PERMISSIONS} from 'react-native-permissions';
import {logoutUser} from '../../redux/userSlice';
const {width} = Dimensions.get('window');

const Home = () => {
  
  const navigation = useNavigation();
  const [activeSlide, setActiveSlide] = useState(0);
  const api_token = useSelector(state => state?.user?.user?.api_token);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const selectedRestaurant = useSelector(
    state => state.user.selectedRestaurant,
  );
  const [refreshing, setRefreshing] = useState(false); // State for pull-to-refresh

  const user = useSelector(state => state?.user?.user);
  console.log('[[[[first]]]]', user);
  console.log('selecefka', selectedRestaurant);
  useEffect(() => {
    if (selectedRestaurant === null) {
      navigation.navigate('AllResturentMap');
    }
  }, [selectedRestaurant]);

  const selectedRestaurantId = useSelector(
    state => state.user.selectedRestaurantId,
  );
  console.log("id",selectedRestaurantId);
  const {items} = useSelector(state => state.menuItems);
  const [menu, setMenu] = useState([]);
  console.log('menuuuuu', menu);
  useEffect(() => {
    setTimeout(() => {
      SplashScreen.hide();
    }, 2000);
  }, []);
  const fetchCartData = async () => {
    try {
      console.log('Home reloaded');
    } catch (error) {
      console.log('Error reloading cart:', error);
    }
  };

  // useFocusEffect(
  //   useCallback(() => {
  //     fetchCartData();
  //   }, []),
  // );
  useEffect(() => {
    fetchCartData;
  }, []);

  const fetchMenuItemsData = async () => {
    if (selectedRestaurantId) {
      setLoading(true);
      try {
        const response = await axios.get(
          `https://pizzerialimoneapp.com/api/showrestaurant/${selectedRestaurantId}`,
          {
            headers: {
              Authorization: `Bearer ${api_token}`,
            },
          },
        );
        console.log('response of menu item ', response);
        setMenu(response.data.restaurant.menu);
      } catch (error) {
        console.error('Error fetching menu:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchMenuItemsData();
  }, [selectedRestaurantId]);

  const handleSelectRestaurant = () => {
    if (!selectedRestaurantId) {
      navigation.navigate('AllResturentMap');
    }
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Promise.all([fetchMenuItemsData(), _PromotionDataApi()])
      .then(() => {
        setRefreshing(false);
      })
      .catch(() => {
        setRefreshing(false);
      });
  }, [selectedRestaurantId, api_token]);
  const requestLocationPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Access Permission',
            message:
              'This app needs access to your location ' +
              'so you can view your current location on the map.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Location permission granted');
        } else {
          console.log('Location permission denied');
        }
      } else if (Platform.OS === 'ios') {
        const status = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
        console.log('Location permission status:', status);

        if (status === 'granted') {
          console.log('Location permission already granted');
        } else {
          const permission = await request(
            PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
          );
          if (permission === 'granted') {
            console.log('Location permission granted on iOS');
          } else {
            console.log('Location permission denied on iOS');
          }
        }
      }
    } catch (err) {
      console.warn(err);
    }
  };
  useEffect(() => {
    requestLocationPermission();
  }, []);
  const dispatch = useDispatch();

  useEffect(() => {
    const updateFCMToken = async () => {
      try {
        await messaging().requestPermission();
        const token = await messaging().getToken();
        console.log('FCM Token:', token);
        const response = await axios.post(
          'https://pizzerialimoneapp.com/api/update-fcm',
          {fcm_token: token},
          {
            headers: {
              Authorization: `Bearer ${api_token}`,
            },
          },
        );
        console.log('FCM token updated successfully:', response.data);

        // Check if the response message indicates user not found
        if (response.data.message === 'User Not found') {
          // Show alert with OK button that logs out the user
          Alert.alert(
            'User Not found',
            'Your user account could not be found. Please try logging in again.',
            [
              {
                text: 'OK',
                onPress: () => handleLogout(),
              },
            ],
          );
        }
      } catch (error) {
        console.error('Error updating FCM token:', error);

        // Also check for User Not found in error response
        if (
          error.response &&
          error.response.data &&
          error.response.data.message === 'User Not found'
        ) {
          Alert.alert(
            'User Not found',
            'Your user account could not be found. Please try logging in again.',
            [
              {
                text: 'OK',
                onPress: () => handleLogout(),
              },
            ],
          );
        }
      }
    };
    updateFCMToken();
  }, []);

  // Add this function to handle logout
  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const [promotionData, setPromotionData] = useState([]);
  // console.log('ptomotion data', JSON.stringify(promotionData));
  const _PromotionDataApi = () => {
    AllGetAPI({url: 'gethomeimage', Token: api_token})
      .then(res => {
        // console.log('response of all check-user api', res);
        if (res.status === 'success') {
          // console.log('response of setPromotionData-------------', res);
          setPromotionData(res?.data);
          // setuserNotFound(true);
        } else {
          console.log('errrrror', res);
        }
      })
      .catch(err => {
        console.log('API error', err);
      });
  };
  useEffect(() => {
    _PromotionDataApi();
  }, []);

  const handleMenuItemPress = cat_name => {
    navigation.navigate('SelectedItem', cat_name);
  };
  const filteredMenu = menu.filter(item =>
    item?.menu_name?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const renderCarouselItem = ({item}) => (
    <View style={styles.carouselItem}>
      <Image source={{uri: item?.cat_icon}} style={styles.carouselImage} />
    </View>
  );

  const renderPagination = () => {
    return (
      <Pagination
        dotsLength={promotionData.length}
        activeDotIndex={activeSlide}
        containerStyle={styles.paginationContainer}
        dotStyle={styles.activeDotStyle}
        inactiveDotStyle={styles.inactiveDotStyle}
        inactiveDotOpacity={0.4}
        inactiveDotScale={0.6}
      />
    );
  };
  const renderMenuCategory = ({item}) => (
    <TouchableOpacity
      style={{
        marginBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 2.5,
      }}
      onPress={() =>
        navigation.navigate('SelectedItem', {
          cat_id: item.id,
          cat_name: item.menu_name,
        })
      }>
      <Image
        source={{uri: item.cat_icon}}
        style={{
          width: 60,
          height: 60,
          // resizeMode: 'contain',
          marginRight: 20,
          borderRadius: 10,
        }}
      />
      <Text style={{fontSize: 18, fontWeight: 'bold'}}>{item.menu_name}</Text>
      <Image
        source={require('../../assets/icons/Next.png')}
        style={styles.nextIcon}
      />
    </TouchableOpacity>
  );

  if (loading) {
    <ActivityIndicator size={'large'} style={{alignSelf: 'center'}} />;
  }

  const {top} = useSafeAreaInsets();
  return (
    <View style={[styles.container, {marginTop: top}]}>
      <View style={{paddingHorizontal: 2.5}}>
        <Header title="Home" rightComponent method />
        {/* <TouchableOpacity
          style={styles.locationContainer}
          onPress={() => {
            navigation.navigate('AllResturentMap');
          }}>
          <Image source={locationIcon} style={styles.locationIcon} />
        </TouchableOpacity> */}
      </View>
      {/* <StatusBar backgroundColor={'#fff'} barStyle={'dark-content'}/> */}
      {/* Search Bar with Location Icon */}
      <View style={styles.searchLocationContainer}>
        {/* <View style={styles.searchContainer}>
          <Image
            source={require('../../assets/icons/Search.png')}
            style={{height: 18, width: 18}}
          />
          <TextInput
            style={styles.searchBar}
            placeholder="Search dishes, near by Pizzeria Limone"
            placeholderTextColor={'#A6ABBE'}
            value={searchQuery}
            onChangeText={setSearchQuery} // Update searchQuery when text changes
          />
        </View> */}
      </View>
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {searchQuery === '' && (
          <>
            <View style={styles.carouselContainer}>
              <Carousel
                layout={'default'}
                data={promotionData} // Static carousel data
                renderItem={renderCarouselItem}
                sliderWidth={wp(100)}
                itemWidth={wp(100)}
                autoplay={true}
                onSnapToItem={index => setActiveSlide(index)} // Update activeSlide when swiping
              />
              {renderPagination()}
            </View>
            <Text style={styles.heading}>Menu</Text>
          </>
        )}

        {/* Heading */}
        <View style={{flex: 1}}>
          {loading ? (
            <ActivityIndicator size={'large'} style={{alignSelf: 'center'}} />
          ) : (
            <>
              {selectedRestaurantId && filteredMenu.length > 0 ? (
                <FlatList
                  data={filteredMenu}
                  renderItem={renderMenuCategory}
                  keyExtractor={item => item.id.toString()}
                  showsVerticalScrollIndicator={false}
                />
              ) : (
                // <Text style={{textAlign: 'center'}}>No menu items found</Text>
                <View style={{alignItems: 'center', justifyContent: 'center'}}>
                  {/* <ActivityIndicator size={'large'} color={'#FFDC00'}/> */}
                </View>
              )}
              <View style={{paddingHorizontal: 2.5}}>
                {selectedRestaurantId === null && (
                  <TouchableOpacity
                    onPress={handleSelectRestaurant}
                    style={{
                      marginTop: 20,
                      padding: 10,
                      backgroundColor: '#f4f4f4',
                      borderRadius: 5,
                    }}>
                    <Text style={{fontSize: 16, color: '#007bff'}}>
                      Select Restaurant
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 10,
  },
  searchLocationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    // backgroundColor: 'red',
    // pad,
    padding: 2.5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    elevation: 2, // Add shadow for Android
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 2,
    width: wp(75),
  },
  locationContainer: {
    paddingVertical: 13,
    width: wp(15),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 2,
    position: 'absolute',
    right: wp(15),
    top: wp(4),
  },
  searchBar: {
    flex: 1,
    height: 40,
    borderColor: 'transparent',
    borderRadius: 20,
    paddingHorizontal: 15,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#000',
  },
  locationIcon: {
    width: 25,
    height: 25,
    resizeMode: 'contain',
  },
  carouselContainer: {
    height: 200, // Adjust height to leave space for pagination
    width: width,
    alignSelf: 'center',
    marginVertical: 10,
    padding: 2.5,
  },
  carouselItem: {
    width: width * 0.9,
    marginHorizontal: '5%',
  },
  carouselImage: {
    width: '100%',
    height: '100%',
    // resizeMode: 'contain',
    borderRadius: 12,
  },
  paginationContainer: {
    position: 'absolute',
    bottom: -40, // Position the dots below the carousel
    alignSelf: 'center',
  },
  activeDotStyle: {
    width: 10,
    height: 5,
    borderRadius: 5,
    backgroundColor: '#FBBD10', // Match the yellow color from the image
  },
  inactiveDotStyle: {
    width: 8,
    height: 5,
    borderRadius: 5,
    backgroundColor: '#FBBD10',
    opacity: 0.4,
  },
  heading: {
    fontSize: 24,
    textAlign: 'left',
    fontFamily: 'Helvetica-Bold',
    marginVertical: 10,
    color: '#000',
    paddingHorizontal: wp(2.5),
  },
  menuContainer: {
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  menuImage: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 14,
    color: '#000',
    fontFamily: 'Helvetica-Bold',
  },
  nextIcon: {
    width: 24,
    height: 24,
    position: 'absolute',
    right: 0,
  },
});

export default Home;
