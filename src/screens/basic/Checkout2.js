import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import Header from '../../components/Header';
import {RadioButton} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const {width} = Dimensions.get('window');

export default function Checkout2() {
  const [deliveryMethod, setDeliveryMethod] = useState('Door Delivery');
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();

  return (
    <View style={{flex: 1, marginTop: top}}>
      <ScrollView style={styles.container}>
        <Header title="Checkout" backButton />
        <View style={styles.content}>
          <View style={styles.addressHeader}>
            <Text style={styles.addressLabel}>Address Details</Text>
            <TouchableOpacity>
              <Text style={styles.changeText}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.addressContainer}>
            <Text style={styles.name}>John Doe</Text>
            <View style={styles.underline} />
            <Text style={styles.address}>123 Fake Street, Fake City</Text>
            <View style={styles.underline} />
            <Text style={styles.phoneNumber}>+39 123 456 7890</Text>
          </View>
          <Text style={styles.addressLabel}>Delivery Method</Text>
          <View style={styles.deliveryMethodContainer}>
            <TouchableOpacity
              style={styles.deliveryMethodOption}
              onPress={() => setDeliveryMethod('Door Delivery')}>
              <RadioButton
                value="Door Delivery"
                status={
                  deliveryMethod === 'Door Delivery' ? 'checked' : 'unchecked'
                }
                onPress={() => setDeliveryMethod('Door Delivery')}
                color="#FA4A0C"
              />
              <Text style={styles.deliveryMethodText}>Door Delivery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deliveryMethodOption}
              onPress={() => setDeliveryMethod('Pickup')}>
              <RadioButton
                value="Pickup"
                status={deliveryMethod === 'Pickup' ? 'checked' : 'unchecked'}
                onPress={() => setDeliveryMethod('Pickup')}
                color="#FA4A0C"
              />
              <Text style={styles.deliveryMethodText}>Pickup</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.infoContainer}>
            <View style={styles.subtotalContainer}>
              <Text style={styles.subtotalText}>Sub-Total</Text>
              <Text style={styles.subtotalText}>$45.00</Text>
            </View>
            {/* <View style={styles.subtotalContainer}>
              <Text style={styles.subtotalText}>Delivery Charges</Text>
              <Text style={styles.subtotalText}>$10</Text>
            </View> */}
          </View>
          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total</Text>
            <Text style={styles.totalText}>$55.0</Text>
          </View>
          <TouchableOpacity
            style={styles.completeOrderButton}
            onPress={() => navigation.navigate('Payment')}>
            <Text style={styles.completeOrderButtonText}>Complete Order</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  content: {
    padding: 20,
  },
  addressContainer: {
    marginVertical: 20,
    padding: 25,
    borderRadius: 10,
    backgroundColor: '#fff',
    elevation: 5,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // marginBottom: 15,
  },
  addressLabel: {
    fontSize: 17,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  changeText: {
    fontSize: 12,
    color: '#FBBD10',
    fontFamily: 'Helvetica',
  },
  addressDetails: {
    marginVertical: 5,
  },
  name: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#231F20',
  },
  underline: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#231F20',
    marginVertical: 5,
  },
  address: {
    fontSize: 14,
    marginVertical: 5,
    fontFamily: 'Helvetica',
  },
  phoneNumber: {
    fontSize: 14,
    color: '#FBBD10',
    fontFamily: 'Helvetica-Bold',
    marginVertical: 5,
  },

  deliveryMethodContainer: {
    elevation: 5,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 15,
    marginVertical: 20,
  },
  deliveryMethodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  deliveryMethodText: {
    fontSize: 14,
    marginLeft: 10,
    fontWeight: 'semi-bold',
    color: '#231F20',
  },
  infoContainer: {
    flex: 1,
    borderBottomWidth: 1,
    borderColor: '#E7E7E7',
    marginVertical: 20,
  },
  subtotalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: width * 0.8,
    alignSelf: 'center',
    marginVertical: 10,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: width * 0.8,
    alignSelf: 'center',
    marginBottom: 20,
  },
  subtotalText: {
    fontSize: 14,
    color: '#000',
  },
  totalText: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  completeOrderButton: {
    width: width * 0.8,
    alignSelf: 'center',
    backgroundColor: '#000',
    borderColor: '#FBBD10',
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 15,
    marginTop: 20,
  },
  completeOrderButtonText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
  },
});
