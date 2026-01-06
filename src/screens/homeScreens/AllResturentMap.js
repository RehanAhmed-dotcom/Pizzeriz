import {StyleSheet, View, Text, Image, TouchableOpacity} from 'react-native';
import React, {useEffect, useState, useRef, useCallback} from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import MapView, {Callout, Marker} from 'react-native-maps';
import {useDispatch, useSelector} from 'react-redux';
import axios from 'axios';
import Header from '../../components/Header';
import {
  setSelectedRestaurant,
  setSelectedRestaurantId,
} from '../../redux/userSlice';
import {clearCart} from '../../redux/cartSlice';
import BottomSheet from '@gorhom/bottom-sheet';
import {useFocusEffect} from '@react-navigation/native';
import Geolocation from '@react-native-community/geolocation';
import MapViewDirections from 'react-native-maps-directions';
import Toast from 'react-native-toast-message';

const AllResturentMap = ({navigation}) => {
  const {top} = useSafeAreaInsets();
  const [restaurants, setRestaurants] = useState([]);
  console.log('restaurants', restaurants);
  const [selectedMarker, setSelectedMarker] = useState(null);
  console.log('selectedMarker', selectedMarker);
  const [location, setLocation] = useState(null);
  const api_token = useSelector(state => state?.user?.user?.api_token);
  const dispatch = useDispatch();
  const mapRef = useRef(null);
  const bottomSheetRef = useRef(null);
  const handleRestaurantClick = item => {
    dispatch(setSelectedRestaurant(item));
    dispatch(setSelectedRestaurantId(item.id));
    dispatch(clearCart());
    setTimeout(() => {
      navigation.goBack();
    }, 500);
  };
  const GOOGLE_MAPS_API_KEY = 'AIzaSyCuL2S1Bqi2p6JnPZSVicVPOzuCMR2yQ6c';

  const [location1, setLocation1] = useState(null);
  const [error, setError] = useState(null);
  console.log('location1location1location1', location1);
  console.log('errorerrorerror', error);
  const getCurrentLocation = () => {
    // First, check if geolocation is available
    if (!Geolocation) {
      console.log('Geolocation is not available');
      setError('Geolocation is not available');
      return;
    }

    // Log that we're starting the request
    console.log('Requesting location...');

    Geolocation.getCurrentPosition(
      position => {
        console.log('Success - Raw position data:', JSON.stringify(position));
        setLocation1(position);
        setError(null);
      },
      error => {
        console.log('Location error:', error);
        console.log('Error code:', error.code);
        console.log('Error message:', error.message);
        setError('Error getting location: ' + error.message);
      },
      {
        enableHighAccuracy: false, // Set to false for faster response
        timeout: 30000, // Increased timeout to 30 seconds
        maximumAge: 60000, // Increased maximum age of cached position
      },
    );
  };

  useEffect(() => {
    console.log('useEffect triggered');
    getCurrentLocation();
  }, []);

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const toRadians = degree => (degree * Math.PI) / 180;
    const R = 6371; // Earth's radius in km

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };
  useFocusEffect(
    useCallback(() => {
      fetchRestaurants();
      return () => {
        setRestaurants([]);
      };
    }, [api_token, location1]),
  );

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
      console.log('response of resturents--------', response.data);
      const allRestaurants = response.data.restaurants;

      if (location1) {
        const userLat = location1.coords.latitude;
        const userLon = location1.coords.longitude;
        const nearbyRestaurants = allRestaurants.filter(restaurant => {
          const distance = calculateDistance(
            userLat,
            userLon,
            parseFloat(restaurant.latitude),
            parseFloat(restaurant.longitude),
          );
          return distance <= 5; // Show restaurants within 5 km
        });
        setRestaurants(allRestaurants);
      } else {
        setRestaurants(allRestaurants);
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    }
  };

  const defaultRegion = {
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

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
      // const firstRestaurant = restaurants[0];
      const region = {
        latitude: location1?.coords.latitude,
        longitude: location1?.coords.longitude,
        latitudeDelta: 0.2,
        longitudeDelta: 0.2,
      };
      mapRef.current.animateToRegion(region, 1000);
    }
  }, [restaurants]);
  return (
    <View style={[styles.maincont, {marginTop: top}]}>
      <Header title="All Restaurants" backButton />
      <MapView style={styles.map} initialRegion={initialRegion} ref={mapRef}>
        {restaurants?.map((restaurant, index) => (
          <Marker
            key={index}
            coordinate={{
              latitude: parseFloat(restaurant.latitude),
              longitude: parseFloat(restaurant.longitude),
            }}
            onPress={() => {
              setSelectedMarker(restaurant);

              const region = {
                latitude: parseFloat(restaurant.latitude) - 0.002,
                longitude: parseFloat(restaurant.longitude),
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              };
              mapRef.current?.animateToRegion(region, 1000);

              // Open the bottom sheet
              bottomSheetRef.current?.expand();
            }}
            title={restaurant.name}>
            {restaurant?.has_limone_lane === 1 ? (
              <Image
                source={require('../../assets/icons/pin3.png')}
                style={styles.markerImage}
                resizeMode="contain"
              />
            ) : (
              <Image
                source={require('../../assets/icons/pin2.png')}
                style={styles.markerImage}
                resizeMode="contain"
              />
            )}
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

        {location1 && selectedMarker && (
          <MapViewDirections
            origin={{
              latitude: location1.coords.latitude,
              longitude: location1.coords.longitude,
            }}
            destination={{
              latitude: parseFloat(selectedMarker.latitude),
              longitude: parseFloat(selectedMarker.longitude),
            }}
            apikey={GOOGLE_MAPS_API_KEY}
            strokeWidth={4}
            strokeColor="blue"
          />
        )}
      </MapView>

      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={['25%', '55%']}
        enablePanDownToClose>
        {selectedMarker && (
          <View style={styles.bottomSheetContent}>
            {selectedMarker?.image && (
              <Image
                source={{uri: selectedMarker?.image}}
                style={{
                  width: '90%',
                  height: 150,
                  resizeMode: 'cover',
                  borderRadius: 20,
                }}
              />
            )}

            <Text style={styles.restaurantName}>
              <Text style={{fontWeight: '400'}}>name: </Text>{' '}
              {selectedMarker.name}
            </Text>
            <Text style={styles.restaurantaddress}>
              {selectedMarker.location}
            </Text>
            <TouchableOpacity
              style={styles.callButton}
              onPress={() => {
                if (selectedMarker.status == 0) {
                  Toast.show({
                    type: 'error',
                    text1: 'Closed!',
                    text2:
                      'The reataurent is Currently Closed, Choose another one!',
                  });
                } else {
                  handleRestaurantClick(selectedMarker);
                }
              }}>
              <Text style={styles.callButtonText}>Select Restaurant</Text>
            </TouchableOpacity>
          </View>
        )}
      </BottomSheet>
    </View>
  );
};

export default AllResturentMap;

const styles = StyleSheet.create({
  maincont: {
    flex: 1,
    backgroundColor: 'white',
  },
  map: {
    flex: 1,
  },
  name: {
    color: 'pink',
    fontSize: 12,
  },
  styles: {
    width: 100,
    height: 100,
    backgroundColor: 'red',
  },
  markerImage: {
    width: 35,
    height: 35,
  },
  bottomSheetContent: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  restaurantName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
  },
  restaurantaddress: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 5,
  },
  callButton: {
    backgroundColor: '#FBBD10',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 50,
  },
  callButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
