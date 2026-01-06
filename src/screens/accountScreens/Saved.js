import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Header from '../../components/Header';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import axios from 'axios';
import {useNavigation} from '@react-navigation/native';
import {setSelectedRestaurantId} from '../../redux/userSlice';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Toast from 'react-native-toast-message';
export default function Saved() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const {top} = useSafeAreaInsets();
  const apiToken = useSelector(state => state?.user?.user?.api_token); // Adjust the path based on your Redux structure
  const dispatch = useDispatch();
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await axios.get(
          'https://pizzerialimoneapp.com/api/Restaurantlist',
          {
            headers: {
              Authorization: `Bearer ${apiToken}`,
            },
          },
        );

        if (response.data.status === 'success') {
          const restaurantData = response.data.properties.map(item => ({
            id: item.restaurant.id.toString(),
            name: item.restaurant.name,
            image: {uri: item.restaurant.image},
          }));
          setRestaurants(restaurantData);
        }
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, [apiToken]);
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
        navigation.goBack();
        Toast.show({
          type: 'success',
          text1: response.data.message,
        });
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
  const navigation = useNavigation();
  const renderItem = ({item}) => (
    <TouchableOpacity style={styles.itemContainer}>
      <View style={styles.itemInnerContainer}>
        <Image source={item.image} style={styles.itemImage} />
        <View style={styles.itemTextContainer}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <Text style={styles.itemName}>{item.name}</Text>
            <TouchableOpacity
              onPress={() => {
                handleLikeRestaurant(item?.id);
              }}>
              <AntDesign name="heart" size={20} color="#FFCD00" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => {
          console.log('Navigating to LikedRestaurantMenu with ID:', item.id);
          dispatch(setSelectedRestaurantId(item.id)); // Dispatch selected restaurant ID to Redux
          navigation.navigate('LikedRestaurantMenu', {id: item.id});
        }}>
        <Text style={styles.trackOrder}>VIEW DETAILS</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title="Saved" backButton />
      <View>
        <View style={{paddingTop: 20}}>
          <FlatList
            showsVerticalScrollIndicator={false}
            data={restaurants}
            renderItem={renderItem}
            keyExtractor={item => item.id}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    // paddingBottom: '22%',
  },
  content: {
    // margin: 20
  },
  itemContainer: {
    backgroundColor: '#fff',
    marginTop: 10,
    paddingHorizontal: 20,
    paddingVertical: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 0}, // Apply shadow to all sides
    shadowOpacity: 0.1,
    shadowRadius: 6, // Increase radius for a more subtle shadow
    elevation: 3,
    borderRadius: 20,
    minHeight: '10%',
    marginBottom: 10,
    marginHorizontal: 20,
  },
  itemInnerContainer: {
    flexDirection: 'row',
    paddingBottom: 10,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#cfcfcf',
  },
  itemImage: {
    width: 50,
    height: 50,
    resizeMode: 'cover',
    marginRight: 15,
    borderRadius: 10,
  },
  itemTextContainer: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#1A1E25',
  },
  viewDetails: {
    color: '#FFCD00',
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    marginTop: 4,
  },
  heartIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  trackOrder: {
    marginTop: 10,
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#FFCD00',
    textAlign: 'center',
  },
});
