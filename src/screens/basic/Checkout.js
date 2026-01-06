import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
} from 'react-native';
import Header from '../../components/Header';
import {RadioButton} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const {width} = Dimensions.get('window');

export default function Checkout() {
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [deliveryMethod, setDeliveryMethod] = useState('Door Delivery');
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();

  return (
    <View style={{flex: 1, marginTop: top}}>
      <ScrollView style={styles.container}>
        <Header title="Checkout" backButton />
        <View style={{paddingHorizontal: 20}}>
          <Text style={styles.label}>Payment Method</Text>
          <View style={styles.paymentMethodContainer}>
            <TouchableOpacity
              style={styles.paymentMethodOption}
              onPress={() => setPaymentMethod('Card')}>
              <RadioButton
                value="Card"
                status={paymentMethod === 'Card' ? 'checked' : 'unchecked'}
                onPress={() => setPaymentMethod('Card')}
                color="#FA4A0C"
              />
              <View style={styles.iconBackground}>
                <Image
                  source={require('../../assets/icons/CreditCard.png')}
                  style={styles.icon}
                />
              </View>
              <Text style={styles.paymentMethodText}>Card</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Delivery Method</Text>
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
            onPress={() => navigation.navigate('Congrats')}>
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
    // paddingHorizontal: 20,
  },
  label: {
    fontSize: 17,
    fontFamily: 'Helvetica-Bold',
    marginVertical: 10,
    color: '#000',
  },
  paymentMethodContainer: {
    elevation: 5,
    backgroundColor: '#FFFfff',
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
  },
  paymentMethodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  iconBackground: {
    width: 40,
    height: 40,
    backgroundColor: '#F47B0A',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginRight: 10,
  },
  icon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  paymentMethodText: {
    fontSize: 17,
    fontFamily: 'Helvetica',
    color: '#231F20',
    marginLeft: 10,
  },
  deliveryMethodContainer: {
    elevation: 5,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
  },
  deliveryMethodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  deliveryMethodText: {
    fontSize: 14,
    fontFamily: 'Helvetica',
    color: '#231F20',
    marginLeft: 10,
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
    fontFamily: 'Helvetica',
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
    borderColor: '#FFCD00',
    borderWidth: 2,
    borderRadius: 30,
    paddingVertical: 15,
    marginVertical: 20,
  },
  completeOrderButtonText: {
    color: '#FFF',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
  },
});
