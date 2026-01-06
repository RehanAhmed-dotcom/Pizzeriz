import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';
import Header from '../../components/Header';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AllGetAPI} from '../../api/Api';
import {useSelector, useDispatch} from 'react-redux';
import {addToCart} from '../../redux/cartSlice';
import Toast from 'react-native-toast-message';

const Rewards = ({navigation}) => {
  const dispatch = useDispatch();
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const [rewardsData, setrewardsData] = useState([]);
  const [trewardsData, settrewardsData] = useState('');
  const [tempPoints, setTempPoints] = useState(null); // Track temporary points

  const _getRewardApi = () => {
    AllGetAPI({url: 'getallrewarditems', Token: apiToken})
      .then(res => {
        if (res.status === 'success') {
          setrewardsData(res.data);
          settrewardsData(res.user_points);
          setTempPoints(res.user_points); // Initialize temp points
        } else {
          console.log('Error:', res);
        }
      })
      .catch(err => console.log('API error:', err));
  };

  useEffect(() => {
    _getRewardApi();

    // Reset temp points when navigating back (assuming order wasn't placed)
    const unsubscribe = navigation.addListener('focus', () => {
      setTempPoints(trewardsData);
    });

    return unsubscribe;
  }, []);

  const [selectedAddOns, setSelectedAddOns] = useState([]);

  const handleAddToCart = itemData => {
    const remainingPoints = tempPoints - itemData.point;

    if (remainingPoints >= 0) {
      Alert.alert(
        'Confirm Redemption',
        `This will use ${itemData.point} points. Continue?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Confirm',
            onPress: () => {
              const validAddOns = selectedAddOns.filter(
                addon => addon !== undefined,
              );
              dispatch(
                addToCart({
                  productId: itemData.item.id,
                  name: itemData.item.iname,
                  price: itemData.item.price,
                  addOns: validAddOns,
                  quantity: 1,
                  special_instructions: '',
                  isFromReward: '1',
                  pointsCost: itemData.point, // Add points cost to cart item
                }),
              );

              // Update temporary points
              setTempPoints(remainingPoints);

              Toast.show({
                type: 'success',
                text1: 'Item added',
                text2: `${itemData.point} points reserved. Remaining: ${remainingPoints}`,
              });

              navigation.goBack();
            },
          },
        ],
      );
    } else {
      Toast.show({
        type: 'error',
        text1: 'Insufficient Points',
        text2: `You need ${itemData.point - tempPoints} more points.`,
      });
    }
  };

  const renderItem = ({item}) => (
    <View style={styles.restaurantItem}>
      <Image
        source={
          item?.images
            ? {uri: item.images[0]?.image}
            : require('../../assets/img/ItemImage1.png')
        }
        style={styles.restaurantImage}
      />
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>{item.item.iname}</Text>
        <Text style={styles.restaurantAddress}>{item.point} points</Text>
        <TouchableOpacity
          style={[
            styles.addButton,
            tempPoints < item.point && styles.disabledButton,
          ]}
          disabled={tempPoints < item.point}
          onPress={() => handleAddToCart(item)}>
          <Text style={styles.addButtonText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const {top} = useSafeAreaInsets();

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title={'Rewards'} backButton />
      <View style={styles.content}>
        <Image
          source={require('../../assets/img/LetterLogo.png')}
          style={styles.headerImage}
        />
        <Text style={styles.headerText}>
          Current Points: {tempPoints}
          {tempPoints !== trewardsData && (
            <Text style={styles.reservedText}>
              {' '}
              (Reserved: {trewardsData - tempPoints})
            </Text>
          )}
        </Text>
        <FlatList
          data={rewardsData}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.restaurantList}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    maxHeight: '88%',
  },
  headerImage: {
    resizeMode: 'contain',
    width: '70%',
    height: 70,
    marginBottom: 10,
    alignSelf: 'center',
  },
  headerText: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 20,
    alignSelf: 'center',
    marginBottom: 20,
    color: '#231F20',
  },
  reservedText: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Helvetica',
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
    resizeMode: 'cover',
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#231F20',
  },
  restaurantAddress: {
    fontSize: 12,
    color: '#231F20',
  },
  addButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#231F20',
    borderRadius: 5,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#CFCFCF',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default Rewards;
