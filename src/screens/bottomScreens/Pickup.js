import React, {useState, useRef, useMemo, useEffect} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  FlatList,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import MapView, {Marker} from 'react-native-maps';
import BottomSheet, {BottomSheetFlatList} from '@gorhom/bottom-sheet';
// import Geolocation from '@react-native-community/geolocation';
import {useNavigation} from '@react-navigation/native';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import axios from 'axios';
import {useDispatch, useSelector} from 'react-redux';
import Header from '../../components/Header';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  setSelectedRestaurant,
  setSelectedRestaurant1,
  setSelectedRestaurantId,
} from '../../redux/userSlice';
import {clearCart} from '../../redux/pickupSlice';

const {width} = Dimensions.get('window');
const Pickup = () => {
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const [onboarding, setOnboarding] = useState(true);
  const dispatch = useDispatch();
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  console.log('restaurants', JSON.stringify(restaurants));
  const navigation = useNavigation();
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['15%', '40%'], []);
  const {top} = useSafeAreaInsets();
  const mapRef = useRef(null); // Reference for MapView

  const defaultRegion = {
    latitude: 37.78825, // Default latitude (if restaurants are empty)
    longitude: -122.4324, // Default longitude (if restaurants are empty)
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };
  const initialRegion =
    restaurants.length > 0 &&
    restaurants[0]?.latitude &&
    restaurants[0]?.longitude
      ? {
          latitude: parseFloat(restaurants[0]?.latitude),
          longitude: parseFloat(restaurants[0]?.longitude),
          latitudeDelta: 1,
          longitudeDelta: 1,
        }
      : defaultRegion;

  const handleSelectRestaurant = item => {
    // console.log('selectedddd idddd:', id)
    // dispatch(setSelectedRestaurant1(item));
    dispatch(clearCart());
    navigation.navigate('RestaurantMenu', {id: item.id});
  };

  const fetchRestaurants = async () => {
    try {
      const response = await axios.get(
        'https://pizzerialimoneapp.com/api/all_restaurant',
        {
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );
      console.log('responseresponse', response.data);
      // Filter restaurants where has_limone_lane is 1
      const filteredRestaurants = response?.data?.restaurants.filter(
        restaurant => restaurant.has_limone_lane == 1,
      );

      // Update state with filtered restaurants
      setRestaurants(filteredRestaurants);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleNextPress = () => {
    setOnboarding(false);
  };
  useEffect(() => {
    if (restaurants.length > 0 && mapRef.current) {
      const firstRestaurant = restaurants[0];
      const region = {
        latitude: parseFloat(firstRestaurant.latitude),
        longitude: parseFloat(firstRestaurant.longitude),
        latitudeDelta: 1,
        longitudeDelta: 1,
      };
      mapRef.current.animateToRegion(region, 1000); // Animate to the restaurant's region
    }
  }, [restaurants]);

  return onboarding ? (
    <View style={styles.onboardingContainer}>
      <Image
        source={require('../../assets/img/PickupBg.png')}
        style={styles.backgroundImage}
      />
      <Image
        source={require('../../assets/img/LetterLogoWhite.png')}
        style={styles.logoImage}
      />
      <View style={styles.textContainer}>
        <Text style={styles.onBoardingheading}>Welcome to Limone Lane</Text>
        <Text style={styles.description}>
          Introducing Limone Lane, our exclusive drive-through pickup window!
          Simply order through the Pizzeria Limone app, drive up to our
          dedicated window, and collect your meal without stepping out of your
          car. Fast, fresh, and convenient – just for you!
        </Text>
        <TouchableOpacity style={styles.nextButton} onPress={handleNextPress}>
          <Text style={styles.nextButtonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  ) : (
    <View style={[styles.container, {marginTop: top}]}>
      <MapView
        style={styles.map}
        initialRegion={location || initialRegion}
        ref={mapRef} // Set the reference for MapView
      >
        {restaurants?.map(location => {
          return (
            <Marker
              coordinate={{
                latitude: parseFloat(location.latitude),
                longitude: parseFloat(location.longitude),
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              title={location.name}>
              <Image
                source={require('../../assets/icons/pin3.png')}
                style={styles.markerImage}
                resizeMode="contain"
              />
            </Marker>
          );
        })}
      </MapView>
      <BottomSheet
        ref={bottomSheetRef}
        index={1}
        snapPoints={snapPoints}
        style={styles.bottomSheet}
        contentContainerStyle={styles.bottomSheetContent}>
        <BottomSheetFlatList
          data={restaurants}
          keyExtractor={item => item.id.toString()}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.restaurantItem}
              onPress={() => {
                handleSelectRestaurant(item);
              }}>
              <Image
                source={{uri: item.image}}
                style={styles.restaurantImage}
              />
              <View style={styles.restaurantInfo}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: wp(70),
                    alignItems: 'center',
                  }}>
                  <Text style={styles.restaurantName}>{item.name}</Text>
                  <Text style={styles.restaurantDistance}>View More</Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: wp(70),
                    alignItems: 'center',
                  }}>
                  <Text style={styles.restaurantAddress}>{item.location}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={{paddingBottom: 20}}
          style={styles.bottomSheetFlatList}
        />
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  onboardingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  logoImage: {
    width: width * 0.8,
    height: 100,
    resizeMode: 'contain',
    position: 'absolute',
    top: '10%',
  },
  textContainer: {
    position: 'absolute',
    bottom: '10%',
    width: '90%',
    alignItems: 'flex-start',
  },
  onBoardingheading: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'left',
    maxWidth: '50%',
  },
  description: {
    fontSize: 14,
    color: '#fff',
    fontFamily: 'Helvetica',
    textAlign: 'left',
    marginBottom: 40,
    lineHeight: 20,
  },
  nextButton: {
    alignSelf: 'center',
    alignItems: 'center',
    width: '90%',
    backgroundColor: '#000',
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 40,
  },
  nextButtonText: {
    fontFamily: 'Helvetica-Bold',
    color: '#fff',
    fontSize: 16,
  },
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  heading: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
    paddingVertical: 10,
  },
  bottomSheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,

    overflow: 'hidden', // Ensures smooth borders
  },
  bottomSheetContent: {
    paddingHorizontal: 16,
    paddingBottom: 20, // Add padding to avoid content being cut off
  },
  titleContainer: {
    paddingTop: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSheetFlatList: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  restaurantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    width: wp(100), // Ensure it's full width
  },
  restaurantImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
    marginRight: 10,
  },
  restaurantInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  restaurantAddress: {
    fontSize: 14,
    color: '#888',
    maxWidth: '70%',
  },
  restaurantDistance: {
    fontSize: 12,
    color: '#FBBD10',
  },
  favIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
  markerImage: {
    width: 35,
    height: 35,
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
});

export default Pickup;
