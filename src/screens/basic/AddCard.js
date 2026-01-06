import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import Header from '../../components/Header';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const {width, height} = Dimensions.get('window');

export default function AddCard() {
  const [cardHolderName, setCardHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvc, setCVC] = useState('');

  const handleAddCard = () => {
    // Handle add card functionality
    console.log('Card Added', {cardHolderName, cardNumber, expiryDate, cvc});
  };
  const {top} = useSafeAreaInsets();

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title={'Add Card'} backButton />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Card Holder Name</Text>
        <TextInput
          style={styles.input}
          value={cardHolderName}
          onChangeText={setCardHolderName}
          placeholder="Enter card holder name"
        />

        <Text style={styles.label}>Card Number</Text>
        <TextInput
          style={styles.input}
          value={cardNumber}
          onChangeText={setCardNumber}
          placeholder="Enter card number"
          keyboardType="numeric"
        />

        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.label}>Expiry Date</Text>
            <TextInput
              style={styles.input}
              value={expiryDate}
              onChangeText={setExpiryDate}
              placeholder="MM/YY"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.column}>
            <Text style={styles.label}>CVC</Text>
            <TextInput
              style={styles.input}
              value={cvc}
              onChangeText={setCVC}
              placeholder="Enter CVC"
              keyboardType="numeric"
              secureTextEntry
            />
          </View>
        </View>
      </ScrollView>
      <TouchableOpacity style={styles.addButton} onPress={handleAddCard}>
        <Text style={styles.addButtonText}>Add Card & Make Payment</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'space-between',
  },
  content: {
    padding: 20,
    marginTop: 10,
    paddingBottom: 100, // Add padding to avoid overlapping the button
  },
  label: {
    fontSize: 14,
    marginBottom: 10,
    color: '#000',
    fontFamily: 'Helvetica-Bold',
  },
  input: {
    backgroundColor: '#F4FBFF',
    borderColor: '#35B6FF',
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  column: {
    flex: 1,
    marginRight: 10,
  },
  addButton: {
    backgroundColor: '#000',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 2,
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
