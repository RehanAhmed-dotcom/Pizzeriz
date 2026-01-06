import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  BackHandler,
} from 'react-native';
import React, { useCallback } from 'react';
import Header from '../../components/Header';
import {
  widthPercentageToDP,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
const width = Dimensions.get('window');

export default function Reciept({route}) {
  const {name, location} = route.params;
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();
  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        navigation.navigate('BottomNav')
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => backHandler.remove();
    }, []),
  );
  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title="Limone Lane"  />
      <View style={styles.content}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{name}</Text>
          {/* <Image
            source={require('../../assets/icons/HeartUnfilled.png')}
            style={styles.heartIcon}
          /> */}
        </View>
        <Text style={styles.itemAddress}>{location}</Text>
      </View>
      <Image
        source={require('../../assets/img/Reciept.png')}
        style={styles.reciept}
      />
      <TouchableOpacity
        style={styles.completeButton}
        onPress={() => navigation.navigate('BottomNav')}>
        <Text style={styles.completeButtonText}>Downlaod Reciept</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 40,
    // marginBottom: 10,
  },
  itemName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  heartIcon: {
    width: wp(5),
    height: wp(5),
    resizeMode: 'contain',
  },
  itemAddress: {
    fontSize: 14,
    color: '#7D7F88',
    marginBottom: 0,
    fontFamily: 'Helvetica',
  },
  reciept: {
    width: 300,
    height: 500,
    overflow: 'visible',
    resizeMode: 'contain',
    alignSelf: 'center',
    top: '-10%',
  },
  completeButton: {
    width: '80%',
    alignSelf: 'center',
    backgroundColor: '#000',
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    position: 'absolute',
    bottom: '5%',
    // left: '12%',
    // right: '0%',
  },
  completeButtonText: {
    fontFamily: 'Helvetica-Bold',
    color: '#fff',
    fontSize: 16,
  },
});
