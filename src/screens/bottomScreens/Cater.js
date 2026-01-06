import {Link, useNavigation} from '@react-navigation/native';
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
  Linking,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import SwiperFlatList from 'react-native-swiper-flatlist';
import {AllGetAPI} from '../../api/Api';
import {useSelector} from 'react-redux';
const img = require('../../assets/img/Catering.png');

const {height, width} = Dimensions.get('window');
const images = [img, img, img, img];

export default function Cater() {
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();
  const [promotionData, setPromotionData] = useState([]);
  // console.log('ptomotion data on cater', JSON.stringify(promotionData));

  const api_token = useSelector(state => state?.user?.user?.api_token);

  const _PromotionDataApi = () => {
    AllGetAPI({url: 'getcatringimage', Token: api_token})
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
  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Text style={styles.heading}>Catering</Text>
      <View style={styles.topContainer}>
        <TouchableOpacity
          style={styles.orderButton}
          onPress={() => {
            Linking.openURL(
              'https://www.ezcater.com/brand/pvt/pizzeria-limone',
            );
          }}>
          <Text style={styles.orderButtonText}>Order Catering Now</Text>
        </TouchableOpacity>
        <Text>---------------- OR ----------------</Text>
        <TouchableOpacity
          style={styles.contactButton}
          onPress={() => navigation.navigate('ContactUs')}>
          <Text style={styles.contactButtonText}>Contact Us</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.carouselContainer}>
        <SwiperFlatList
          showPagination
          autoplay
          autoplayLoop
          paginationActiveColor="#FCCE01"
          paginationDefaultColor="#7B670E"
          paginationStyle={styles.paginationStyle}
          paginationStyleItem={styles.paginationDot}
          data={promotionData}
          renderItem={({item}) => (
            <View style={styles.carouselItem}>
              <Image
                source={{uri: item?.cat_icon}}
                style={styles.carouselImage}
              />
            </View>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'space-between',
  },
  topContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  heading: {
    fontSize: 32,
    fontFamily: 'Goodlife-Brush',
    color: '#000',
    textAlign: 'center',
    marginTop: 50,
  },
  orderButton: {
    width: width * 0.8,
    backgroundColor: '#000',
    paddingVertical: 15,
    borderColor: '#FCCE01',
    borderWidth: 1,
    paddingHorizontal: 40,
    borderRadius: 30,
    marginBottom: 10,
  },
  orderButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
  },
  contactButton: {
    width: width * 0.8,
    backgroundColor: '#fff',
    paddingVertical: 15,
    borderColor: '#FCCE01',
    borderWidth: 1,
    paddingHorizontal: 40,
    borderRadius: 30,
    marginVertical: 10,
  },
  contactButtonText: {
    color: '#000',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
  },
  carouselContainer: {
    width: '100%',
    height: height * 0.4,
  },
  carouselItem: {
    width: width,
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselImage: {
    width: '100%',
    height: '100%',
    // resizeMode: 'cover',
  },
  paginationStyle: {
    top: -25,
  },
  paginationDot: {
    width: 8,
    height: 8,
  },
});
