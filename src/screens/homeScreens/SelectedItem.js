import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import Header from '../../components/Header';
import {useDispatch, useSelector} from 'react-redux';
import {fetchCategoryItems} from '../../redux/menuItemsSlice';
import {useNavigation} from '@react-navigation/native';
import nextIcon from '../../assets/icons/Next.png';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

export default function SelectedItem({route}) {
  const navigation = useNavigation();
  const selectedRestaurantId = useSelector(
    state => state.user.selectedRestaurantId,
  );

  const dispatch = useDispatch();
  const {catItems, loading, currentCategory} = useSelector(
    state => state.menuItems,
  );
  const api_token = useSelector(state => state?.user?.user?.api_token);
  const {cat_name} = route.params;
  const cat_id = route.params.cat_id;
  console.log('cat_id', cat_id);

  useEffect(() => {
    if (!catItems || catItems.length === 0 || currentCategory !== cat_name) {
      // Fetch items if they haven't been fetched yet or if the category has changed
      dispatch(
        fetchCategoryItems({cat_name, cat_id, selectedRestaurantId, api_token}),
      );
    }
  }, [dispatch, cat_name, api_token, catItems, currentCategory]);

  const handleMenuItemPress = item => {
    navigation.navigate('ItemDetail', {item});
  };

  if (loading) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <ActivityIndicator size={'large'} color={'#FFDC00'} />
      </View>
    );
  }
  const {top} = useSafeAreaInsets();

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title={`${cat_name}`} backButton />
      <ScrollView
        style={styles.menuContainer}
        showsVerticalScrollIndicator={false}>
        {catItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => handleMenuItemPress(item)}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Image
                source={{uri: item?.images[0]?.image}}
                style={styles.menuImage}
              />
              <View>
                <Text style={styles.menuText}>{item?.iname}</Text>
                {/* {item?.points && (
                  <Text
                    style={[
                      styles.menuText,
                      {
                        fontSize: 14,
                        fontFamily: 'Helvetica',
                      },
                    ]}>
                    {item?.points} points
                  </Text>
                )} */}
              </View>
            </View>
            <Image source={nextIcon} style={styles.nextIcon} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  menuContainer: {
    paddingHorizontal: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    justifyContent: 'space-between',
  },
  menuImage: {
    width: 50,
    height: 50,
    resizeMode: 'cover',
    borderRadius: 10,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
    // backgroundColor: 'red',
    width: 230,
  },
  nextIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
});
