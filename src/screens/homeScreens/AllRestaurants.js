import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import axios from 'axios';
import {useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useDispatch} from 'react-redux'; // Import useDispatch to dispatch actions
import {
  setSelectedRestaurant,
  setSelectedRestaurantId,
} from '../../redux/userSlice';
import {clearCart} from '../../redux/cartSlice';

const AllRestaurants = ({navigation}) => {
  const [restaurants, setRestaurants] = useState([]);
  const api_token = useSelector(state => state?.user?.user?.api_token);
  const dispatch = useDispatch(); // Get dispatch function
  // console.log(restaurants)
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
              Authorization: `Bearer ${api_token}`, // Add the auth header
            },
          },
        );
        setRestaurants(response.data.restaurants);
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      }
    };

    fetchRestaurants();
  }, [api_token]);

  const handleRestaurantClick = item => {
    dispatch(setSelectedRestaurant(item));
    dispatch(setSelectedRestaurantId(item.id));
    dispatch(clearCart());
    navigation.goBack();
  };

  const renderItem = ({item}) => (
    <TouchableOpacity
      style={styles.restaurantItem}
      onPress={() => handleRestaurantClick(item)} // Handle restaurant click
    >
      <Image source={{uri: item.image}} style={styles.restaurantImage} />
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>{item.name}</Text>
        <Text style={styles.restaurantAddress}>{item.location}</Text>
      </View>
    </TouchableOpacity>
  );

  const {top} = useSafeAreaInsets();

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../../assets/icons/back.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>
        <Image
          source={require('../../assets/img/LetterLogo.png')}
          style={styles.logo}
        />
      </View>
      <Text style={styles.heading}>All Restaurants</Text>
      <FlatList
        showsVerticalScrollIndicator={false}
        data={restaurants}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.restaurantList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  backIcon: {
    width: 24,
    height: 24,
    marginRight: 20,
  },
  logo: {
    flex: 1,
    height: 40,
    resizeMode: 'contain',
  },
  heading: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    padding: 20,
    textAlign: 'center',
    color: '#231F20',
  },
  restaurantList: {
    paddingHorizontal: 20,
  },
  restaurantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomColor: '#CFCFCF',
    borderBottomWidth: 1,
  },
  restaurantImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
    marginRight: 20,
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
    color: '#231F20',
  },
  restaurantAddress: {
    fontSize: 14,
    color: '#231F20',
  },
});

export default AllRestaurants;
