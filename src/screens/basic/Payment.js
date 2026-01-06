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
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const {width} = Dimensions.get('window');

export default function Payment() {
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState('CreditCard');
  const [focusedPayment, setFocusedPayment] = useState('ApplePay');
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();

  return (
    <View style={{flex: 1, marginTop: top}}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Header title={'Payment'} backButton />
        <View style={styles.content}>
          <Text style={styles.label}>Payment Method</Text>
          <View style={styles.paymentOption}>
            <TouchableOpacity
              style={styles.radioButton}
              onPress={() => setSelectedPaymentMethod('CreditCard')}>
              <View
                style={[
                  styles.radioButtonIcon,
                  selectedPaymentMethod === 'CreditCard' &&
                    styles.radioButtonSelected,
                ]}
              />
            </TouchableOpacity>
            <View style={styles.iconContainer}>
              <Image
                source={require('../../assets/icons/CreditCard.png')}
                style={styles.creditCardIcon}
              />
            </View>
            <Text style={styles.paymentText}>Card</Text>
          </View>

          <View style={styles.paymentOptionsRow}>
            <View style={styles.paymentOptionContainer}>
              <TouchableOpacity
                style={[
                  styles.paymentOptionButton,
                  focusedPayment === 'ApplePay' && styles.focusedPayment,
                ]}
                onPress={() => setFocusedPayment('ApplePay')}>
                {focusedPayment === 'ApplePay' && (
                  <Image
                    source={require('../../assets/icons/Tick.png')}
                    style={styles.tickIcon}
                  />
                )}
                <Image
                  source={require('../../assets/img/ApplePay.png')}
                  style={styles.paymentOptionIcon}
                />
              </TouchableOpacity>
              <Text style={styles.paymentOptionName}>Apple Pay</Text>
            </View>

            <View style={styles.paymentOptionContainer}>
              <TouchableOpacity
                style={[
                  styles.paymentOptionButton,
                  focusedPayment === 'Visa' && styles.focusedPayment,
                ]}
                onPress={() => setFocusedPayment('Visa')}>
                {focusedPayment === 'Visa' && (
                  <Image
                    source={require('../../assets/icons/Tick.png')}
                    style={styles.tickIcon}
                  />
                )}
                <Image
                  source={require('../../assets/img/Visa.png')}
                  style={styles.paymentOptionIcon}
                />
              </TouchableOpacity>
              <Text style={styles.paymentOptionName}>Visa</Text>
            </View>
          </View>

          <View style={styles.noCardContainer}>
            <Image
              source={require('../../assets/img/CreditCard.png')}
              style={styles.noCardImage}
            />
            <Text style={styles.noCardText}>No master card added</Text>
            <Text style={styles.noCardSubText}>
              You can add a mastercard and save it for later
            </Text>
          </View>

          <TouchableOpacity
            style={styles.addCardButton}
            onPress={() => navigation.navigate('AddCard')}>
            <Text style={styles.addCardButtonText}>+ Add new Card</Text>
          </TouchableOpacity>

          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total</Text>
            <Text style={styles.totalAmount}>$45.00</Text>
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
  },
  content: {
    padding: 30,
  },
  label: {
    fontSize: 17,
    marginBottom: 10,
    fontWeight: 'bold',
    color: '#231F20',
    marginBottom: 20,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#fff',
    elevation: 2,
    padding: 20,
    borderRadius: 10,
  },
  radioButton: {
    height: 15,
    width: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FA4A0C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  radioButtonIcon: {
    height: 12,
    width: 12,
    borderRadius: 6,
  },
  radioButtonSelected: {
    backgroundColor: '#FA4A0C',
    width: 10,
    height: 10,
  },
  iconContainer: {
    width: 40,
    height: 30,
    backgroundColor: '#F47B0A',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    marginRight: 10,
  },
  creditCardIcon: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  paymentText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  paymentOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  paymentOptionContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  paymentOptionButton: {
    width: '100%',
    padding: 15,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusedPayment: {
    borderColor: '#FBBD10',
    borderWidth: 1,
  },
  paymentOptionIcon: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
  tickIcon: {
    width: 20,
    height: 20,
    position: 'absolute',
    top: 5,
    right: 5,
  },
  paymentOptionName: {
    fontSize: 16,
    marginTop: 10,
  },
  noCardContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  noCardImage: {
    width: '80%',
    height: 200,
    marginBottom: 10,
    resizeMode: 'contain',
  },
  noCardText: {
    fontSize: 16,
    color: '#000',
    marginBottom: 5,
    fontFamily: 'Helvetica-Bold',
  },
  noCardSubText: {
    fontSize: 15,
    color: '#2D2D2D',
    textAlign: 'center',
    fontFamily: 'Helvetica',
  },
  addCardButton: {
    width: '100%',
    alignSelf: 'center',
    borderColor: '#FBBD10',
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 15,
    marginVertical: 20,
    backgroundColor: 'transparent',
  },
  addCardButtonText: {
    color: '#FBBD10',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignSelf: 'center',
    marginVertical: 20,
  },
  totalText: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
    // fontWeight:'bold'
  },
  totalAmount: {
    fontSize: 16,
    // fontWeight: 'bold',
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  completeOrderButton: {
    width: '100%',
    alignSelf: 'center',
    backgroundColor: '#000',
    borderColor: '#FBBD10',
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 20,
  },
  completeOrderButtonText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
