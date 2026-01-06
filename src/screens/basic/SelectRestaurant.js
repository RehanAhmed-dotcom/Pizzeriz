import React, {useRef, useMemo, useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PermissionsAndroid,
  Image,
  Platform,
  ScrollView,
} from 'react-native';
import MapView, {Marker} from 'react-native-maps';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {useNavigation} from '@react-navigation/native';
import Header from '../../components/Header';
import {useSelector, useDispatch} from 'react-redux';
import axios from 'axios';
import {
  setOrderMethod,
  setSelectedRestaurant,
  setSelectedRestaurantId,
  setUser,
} from '../../redux/userSlice';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import Geolocation from '@react-native-community/geolocation';
import {clearCart} from '../../redux/cartSlice';

export default function SelectRestaurant() {
  const selectedRestaurant = useSelector(
    state => state.user.selectedRestaurant,
  );
  console.log('selectedRestaurant', selectedRestaurant);
  const [selectedone, setselectedone] = useState('');
  const navigation = useNavigation();
  const bottomSheetRef = useRef(null);
  const dispatch = useDispatch();
  const snapPoints = useMemo(() => ['25%', '55%'], []);
  const [location, setLocation] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  console.log('restaurants on select resturent', JSON.stringify(restaurants));
  const method = useSelector(state => state.user.orderMethod);
  const [selectedMethod, setSelectedMethod] = useState(method);
  const api_token = useSelector(state => state?.user?.user?.api_token);
  const user = useSelector(state => state?.user?.user);
  const [userAddress, setUserAddress] = useState('');
  const mapRef = useRef(null);

  useEffect(() => {
    setSelectedMethod(method);
  }, [method]);

  const handleRestaurantClick = item => {
    // Check if the restaurant is open
    if (item.status === 0) {
      setselectedone(item);

      Toast.show({
        type: 'error',
        text1: 'Restaurant Closed',
        text2: `${item.name} is currently closed and cannot be selected.`,
      });
      return; // Exit the function if the restaurant is closed
    }

    // If the restaurant is open, proceed with setting it
    setselectedone(item);
    dispatch(setSelectedRestaurant(item));
    dispatch(setSelectedRestaurantId(item.id));
    dispatch(clearCart());

    // Animate to the restaurant location with a vertical offset
    if (mapRef.current && item.latitude && item.longitude) {
      const lat = parseFloat(item.latitude);
      const lng = parseFloat(item.longitude);

      // Calculate a position slightly above center (by reducing the latitude)
      const offsetFactor = 0.0015; // This shifts the marker up on the screen

      const region = {
        latitude: lat - offsetFactor,
        longitude: lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      mapRef.current.animateToRegion(region, 300);
    }
  };

  useEffect(() => {
    const fetchRestaurants = async () => {
      if (!api_token) {
        console.error('API token is missing');
        return;
      }
      try {
        const response = await axios.get(
          'https://pizzerialimoneapp.com/api/all_restaurant',
          {
            headers: {
              Authorization: `Bearer ${api_token}`,
            },
          },
        );

        if (response.data && response.data.restaurants) {
          setRestaurants(response.data.restaurants);
        } else {
          console.error('Invalid response structure:', response.data);
        }
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      }
    };

    fetchRestaurants();
  }, [api_token]);

  const defaultRegion = {
    latitude: 33.5954,
    longitude: 73.054,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };
  const [location1, setLocation1] = useState(null);
  console.log('location1', location1);
  const [error, setError] = useState(null);

  const fetchAddressFromCoords = async (latitude, longitude) => {
    try {
      const apiKey = 'AIzaSyCuL2S1Bqi2p6JnPZSVicVPOzuCMR2yQ6c'; // Replace with actual API key
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`,
      );

      console.log('Geocode response:', response.data); // Debug log

      if (response.data.status === 'OK' && response.data.results.length > 0) {
        const formattedAddress = response.data.results[0].formatted_address;
        setUserAddress(formattedAddress);
        console.log('Address set:', formattedAddress); // Debug log
      } else {
        setUserAddress('Address not found');
        console.log('No address found in response'); // Debug log
      }
    } catch (err) {
      console.error('Error fetching address:', err);
      setUserAddress('Unable to fetch address');
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchLocation = async () => {
      try {
        const locationData = await getCurrentLocation();
        if (isMounted && locationData) {
          console.log('Location fetched:', locationData); // Debug log
        }
      } catch (err) {
        console.error('Failed to fetch location:', err);
      }
    };

    fetchLocation();

    return () => {
      isMounted = false;
    };
  }, []);
  const getCurrentLocation = async () => {
    if (!Geolocation) {
      setError('Geolocation is not available');
      return;
    }

    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message:
              'We need your location to show your current position on the map.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          setError('Location permission denied');
          return;
        }
      } catch (err) {
        console.warn(err);
        setError('Error requesting location permission');
        return;
      }
    }

    Geolocation.getCurrentPosition(
      position => {
        setLocation1(position);
        setError(null);
        fetchAddressFromCoords(
          position.coords.latitude,
          position.coords.longitude,
        );
      },
      error => {
        setError('Error getting location: ' + error.message);
      },
      {
        enableHighAccuracy: false,
        timeout: 30000,
        maximumAge: 60000,
      },
    );
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const handleMethodChange = method => {
    dispatch(setOrderMethod(method));
  };

  const {top} = useSafeAreaInsets();

  const initialRegion = location1
    ? {
        latitude: location1?.coords.latitude,
        longitude: location1.coords.longitude,
        latitudeDelta: 1,
        longitudeDelta: 1,
      }
    : defaultRegion;

  useEffect(() => {
    if (location1 && mapRef.current) {
      const region = {
        latitude: location1?.coords.latitude,
        longitude: location1?.coords.longitude,
        latitudeDelta: 0.2,
        longitudeDelta: 0.2,
      };
      mapRef.current.animateToRegion(region, 1000);
    }
  }, [restaurants]);

  // Function to format time (e.g., "11:20" to "11:20 AM")
  const formatTime = timeString => {
    if (!timeString) return '';

    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);

    if (hour === 0) {
      return `12:${minutes} AM`;
    } else if (hour < 12) {
      return `${hour}:${minutes} AM`;
    } else if (hour === 12) {
      return `12:${minutes} PM`;
    } else {
      return `${hour - 12}:${minutes} PM`;
    }
  };

  // Get current day
  const getCurrentDay = () => {
    const days = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    return days[new Date().getDay()];
  };

  // Find today's hours
  const getTodayHours = () => {
    if (!selectedone || !selectedone.timmings) return 'Hours not available';

    const today = getCurrentDay();
    const todayHours = selectedone.timmings.find(t => t.day === today);

    if (!todayHours) return 'Closed today';
    return `${formatTime(todayHours.status_time)} - ${formatTime(
      todayHours.close_time,
    )}`;
  };

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={location1 || initialRegion}>
        {restaurants.map((restaurant, index) => (
          <Marker
            key={index}
            coordinate={{
              latitude: parseFloat(restaurant.latitude),
              longitude: parseFloat(restaurant.longitude),
            }}
            onPress={() => {
              handleRestaurantClick(restaurant);
            }}
            title={restaurant.name}>
            <Image
              source={require('../../assets/icons/pin2.png')}
              style={styles.markerImage}
              resizeMode="contain"
            />
          </Marker>
        ))}

        {location1 && (
          <Marker
            coordinate={{
              latitude: location1?.coords?.latitude,
              longitude: location1?.coords?.longitude,
            }}>
            <Image
              source={require('../../assets/icons/mylocation.png')}
              style={styles.markerImage}
              resizeMode="contain"
            />
          </Marker>
        )}
      </MapView>

      <BottomSheet
        ref={bottomSheetRef}
        index={1}
        snapPoints={snapPoints}
        style={styles.bottomSheet}>
        <BottomSheetScrollView
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={true}>
          <Header title={'Nearby'} />
          <View style={styles.sheetContent}>
            {/* Button Container */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  selectedMethod === 'pickup'
                    ? styles.activeButton
                    : styles.inactiveButton,
                  {borderTopStartRadius: 30, borderBottomStartRadius: 30},
                ]}
                onPress={() => handleMethodChange('Pickup')}>
                <Text
                  style={
                    selectedMethod === 'pickup'
                      ? styles.activeButtonText
                      : styles.inactiveButtonText
                  }>
                  Pickup
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  selectedMethod === 'delivery'
                    ? styles.activeButton
                    : styles.inactiveButton,
                  {borderTopEndRadius: 30, borderBottomEndRadius: 30},
                ]}
                onPress={() => {
                  Toast.show({
                    type: 'success',
                    text1: 'Comming Soon',
                    text2: 'this feature will be available soon!',
                  });
                }}>
                <Text
                  style={
                    selectedMethod === 'delivery'
                      ? styles.activeButtonText
                      : styles.inactiveButtonText
                  }>
                  Deliver
                </Text>
              </TouchableOpacity>
            </View>

            {/* My Location Section */}
            <View style={styles.sectionDivider}>
              <Text style={styles.sectionTitle}>My Location</Text>
            </View>
            <TouchableOpacity style={styles.locationItem}>
              <View style={styles.locationInfo}>
                <Text style={styles.locationLabel}>Location</Text>
                <Text style={styles.locationAddress}>
                  {userAddress || 'Fetching address...'}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Selected Restaurant Section */}
            {selectedone ? (
              <>
                <View style={styles.sectionDivider}>
                  <Text style={styles.sectionTitle}>Selected Restaurant</Text>
                </View>
                <View style={styles.selectedRestaurantTile}>
                  <View style={styles.tileHeader}>
                    <View style={styles.tileHeaderContent}>
                      <Text style={styles.restaurantName}>
                        {selectedone.name}
                      </Text>
                      <Text style={styles.todayHours}>
                        Today: {getTodayHours()}
                      </Text>
                    </View>
                    {selectedone.image && (
                      <Image
                        source={{uri: selectedone.image}}
                        style={styles.tileImage}
                        resizeMode="cover"
                      />
                    )}
                  </View>
                  <Text style={styles.locationAddress}>
                    {selectedone.location}
                  </Text>
                  <View style={styles.detailsRow}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Payment</Text>
                      <Text style={styles.detailValue}>
                        {selectedone.payment || 'N/A'}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Tax</Text>
                      <Text style={styles.detailValue}>
                        {selectedone.Tax || '0'}%
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Limone Lane</Text>
                      <Text style={styles.detailValue}>
                        {selectedone.has_limone_lane ? 'Yes' : 'No'}
                      </Text>
                    </View>
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.noSelectionContainer}>
                <Text style={styles.noSelectionText}>
                  Select a restaurant from the map
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.ContinueButton}
            onPress={() => {
              if (!selectedone) {
                Toast.show({
                  type: 'error',
                  text1: 'Select Restaurant',
                  text2: 'Click on a restaurant pin to proceed',
                });
              } else if (selectedone?.status === 0) {
                Toast.show({
                  type: 'error',
                  text1: 'Restaurant Closed',
                  text2: `${selectedone?.name} is currently closed.`,
                });
              } else {
                navigation.navigate('BottomNav');
              }
            }}>
            <Text style={styles.ContinueButtonText}>Continue</Text>
          </TouchableOpacity>
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: 'white',
  },
  sheetContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '90%',
    alignSelf: 'center',
    paddingTop: 20,
    marginHorizontal: 30,
    borderTopColor: '#cfcfcf',
    borderTopWidth: 1,
  },
  modalButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 20,
  },
  activeButton: {
    backgroundColor: '#000',
  },
  inactiveButton: {
    backgroundColor: '#FFF',
    borderColor: '#000',
    borderWidth: 1,
  },
  activeButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontFamily: 'Helvetica-Bold',
  },
  inactiveButtonText: {
    color: '#000',
    fontSize: 15,
    fontFamily: 'Helvetica-Regular',
  },
  sectionDivider: {
    borderBottomColor: '#cfcfcf',
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    color: '#000',
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
    lineHeight: 22,
  },
  locationItem: {
    paddingVertical: 10,
    marginBottom: 10,
  },
  locationInfo: {
    paddingHorizontal: 5,
  },
  locationLabel: {
    fontSize: 16,
    color: '#000',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 5,
  },
  locationAddress: {
    fontSize: 14,
    color: '#888',
    fontFamily: 'Helvetica',
  },
  selectedRestaurantTile: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee',
    padding: 12,
    marginBottom: 10,
  },
  tileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  tileHeaderContent: {
    flex: 1,
    paddingRight: 10,
  },
  tileImage: {
    width: 60,
    height: 60,
    borderRadius: 5,
  },
  restaurantName: {
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
    marginBottom: 4,
  },
  todayHours: {
    fontSize: 13,
    color: '#555',
    fontFamily: 'Helvetica',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#888',
    fontFamily: 'Helvetica',
  },
  detailValue: {
    fontSize: 14,
    color: '#000',
    fontFamily: 'Helvetica-Bold',
  },
  noSelectionContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noSelectionText: {
    fontSize: 14,
    color: '#888',
    fontFamily: 'Helvetica-Regular',
    textAlign: 'center',
  },
  ContinueButton: {
    marginTop: 10,
    backgroundColor: '#000',
    borderColor: '#FBBD10',
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 15,
    width: '80%',
    alignSelf: 'center',
    marginBottom: 20,
  },
  ContinueButtonText: {
    color: '#FFF',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
  },
  markerImage: {
    width: 35,
    height: 35,
  },
});
