import React, {useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  ScrollView,
} from 'react-native';
import MapView from 'react-native-maps';
import BottomSheet from '@gorhom/bottom-sheet';
import StepIndicator from 'react-native-step-indicator';
import {useNavigation} from '@react-navigation/native';
import Header from '../../components/Header';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const TrackOrder = ({route}) => {
  const order = route.params?.order || {}; // Ensure order object is available
  console.log('order', order);
  const orderDetails = Array.isArray(order.order_details)
    ? order.order_details
    : [];

  console.log('Order Details:', orderDetails);

  const snapPoints = useMemo(() => ['30%', '60%'], []);
  const stepLabels = ['placed', 'confirmed', 'dispatched', 'shipped'];

  const customStyles = {
    stepIndicatorSize: 30,
    currentStepIndicatorSize: 35,
    separatorStrokeWidth: 2,
    currentStepStrokeWidth: 3,
    stepStrokeCurrentColor: '#FFCD00',
    stepStrokeWidth: 3,
    stepStrokeFinishedColor: '#FFCD00',
    stepStrokeUnFinishedColor: '#A0A5BA',
    separatorFinishedColor: '#FFCD00',
    separatorUnFinishedColor: '#A0A5BA',
    stepIndicatorFinishedColor: '#FFCD00',
    stepIndicatorUnFinishedColor: '#E8E8E8',
    stepIndicatorCurrentColor: '#FFFFFF',
    stepIndicatorLabelFontSize: 13,
    currentStepIndicatorLabelFontSize: 13,
    stepIndicatorLabelCurrentColor: '#000',
    stepIndicatorLabelFinishedColor: '#FFFFFF',
    stepIndicatorLabelUnFinishedColor: '#A0A5BA',
    labelColor: '#A0A5BA',
    labelSize: 13,
    currentStepLabelColor: '#FFCD00',
  };

  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();

  return (
    <View style={[styles.container, {marginTop: top}]}>
      {/* Full Screen Map */}
      <MapView style={StyleSheet.absoluteFillObject} />
      <Header title={'Track Your Order'} backButton />
      {/* Bottom Sheet */}
      <BottomSheet
        snapPoints={snapPoints}
        containerStyle={styles.bottomSheetContainer}>
        {/* <ScrollView contentContainerStyle={{flexGrow: 1}}> */}
        <View style={styles.sheetContent}>
          {/* Item Container */}
          {orderDetails.length > 0 && (
            <View style={styles.itemContainer}>
              <Image
                source={{uri: orderDetails[0]?.item?.images[0]?.image}}
                style={styles.itemImage}
              />
              <View style={styles.itemDetails}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemName}>
                    {orderDetails[0]?.item?.iname}
                  </Text>
                  <Text style={styles.itemDate}>{order.order_date}</Text>
                </View>
                <Text numberOfLines={3} style={styles.itemDescription}>
                  {orderDetails[0]?.item?.description}
                </Text>
              </View>
            </View>
          )}

          {/* Delivery Time */}
          {order.picktime ? (
            <>
              <Text style={styles.deliveryTime}>{order.picktime}</Text>
              <Text style={styles.estimatedTime}>Estimated delivery time</Text>
            </>
          ) : null}
          {/* Steps Indicator */}
          <View style={styles.stepIndicatorContainer}>
            <StepIndicator
              direction="vertical"
              customStyles={customStyles}
              currentPosition={stepLabels.indexOf(order.order_status) + 1}
              labels={stepLabels}
              stepCount={stepLabels.length}
            />
          </View>
        </View>
        {/* </ScrollView> */}
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bottomSheetContainer: {
    backgroundColor: 'transparent',
  },
  sheetContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    height: '100%',
  },
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderRadius: 20,
    marginBottom: 20,
  },
  itemImage: {
    width: 60,
    height: 70,
    borderRadius: 10,
    marginRight: 10,
    resizeMode: 'cover',
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  itemDate: {
    fontSize: 12,
    color: '#A0A5BA',
  },
  itemDescription: {
    fontSize: 14,
    color: '#A0A5BA',
    maxWidth: '100%',
  },
  deliveryTime: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginVertical: 10,
    textAlign: 'center',
  },
  estimatedTime: {
    fontSize: 16,
    color: '#A0A5BA',
    marginBottom: 20,
    textAlign: 'center',
  },
  stepIndicatorContainer: {
    height: 200,
    marginBottom: 20,
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderTopColor: '#E8E8E8',
    borderTopWidth: 1,
  },
  userImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  userRole: {
    fontSize: 14,
    color: '#A0A5BA',
  },
  callButton: {
    top: 10,
    right: -20,
  },
  callIcon: {
    width: 80,
    height: 80,
  },
});

export default TrackOrder;
