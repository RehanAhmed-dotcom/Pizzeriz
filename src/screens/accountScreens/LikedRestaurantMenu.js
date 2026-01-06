import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import axios from 'axios';
import {useDispatch, useSelector} from 'react-redux';
import Header from '../../components/Header';
import Navigation from '../../navigation/Navigation';
import {setSelectedRestaurantId} from '../../redux/userSlice';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

export default function LikedRestaurantMenu() {
  const route = useRoute();
  const {id} = route.params; // Retrieve restaurant ID from route parameters
  const [menuItems, setMenuItems] = useState([]);
  console.log('menuItems', JSON.stringify(menuItems));
  const [loading, setLoading] = useState(true);
  console.log(id);
  const navigation = useNavigation();
  // console.log(menuItems);
  // Access the API token from Redux
  const apiToken = useSelector(state => state?.user?.user?.api_token); // Adjust the path based on your Redux structure
  const dispatch = useDispatch();

  const handleOnPress = item => {
    console.log(item.cat_name);

    navigation.navigate('SelectedItem', {cat_name: item.cat_name});
  };
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const response = await axios.get(
          `https://pizzerialimoneapp.com/api/showrestaurant/${id}`,
          {
            headers: {
              Authorization: `Bearer ${apiToken}`,
            },
          },
        );
        // console.log(response.data);

        if (response.data.status === 'success') {
          setMenuItems(response.data.restaurant); // Adjust based on the response structure
        }
      } catch (error) {
        console.error('Error fetching menu items:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [id, apiToken]);
  const {top} = useSafeAreaInsets();
  const renderItem = ({item}) => (
    <TouchableOpacity
      style={styles.itemContainer}
      onPress={() => handleOnPress(item)}>
      <Image source={{uri: item.cat_icon}} style={styles.itemImage} />
      <Text style={styles.itemName}>{item.menu_name}</Text>
      <Image
        source={require('../../assets/icons/Next.png')}
        style={styles.nextIcon}
      />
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
    <View style={{flex: 1, marginTop: top}}>
      <Header title={menuItems?.name} backButton />

      <View style={styles.container}>
        <FlatList
          data={menuItems.menu}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff', paddingHorizontal: 16},
  loadingContainer: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  itemContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 10,
    resizeMode: 'cover',
  },
  itemName: {flex: 1, fontSize: 16, color: '#333', fontWeight: 'bold'},
  nextIcon: {width: 20, height: 20},
});
