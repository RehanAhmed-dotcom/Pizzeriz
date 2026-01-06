import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Header from '../../components/Header';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useSelector} from 'react-redux';
import axios from 'axios';
import Toast from 'react-native-toast-message';

const {height} = Dimensions.get('window');

const ContactUs = () => {
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();
  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  // State to store input values
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  // State to store validation errors
  const [errors, setErrors] = useState({});
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const [isThankYouVisible, setIsThankYouVisible] = useState(false);

  // Email validation function
  const isValidEmail = email => /\S+@\S+\.\S+/.test(email);

  // Submit handler

  const handleSubmit = async () => {
    let validationErrors = {};

    if (!name.trim()) {
      validationErrors.name = 'Name is required';
    }
    if (!email.trim() || !isValidEmail(email)) {
      validationErrors.email = 'Please enter a valid email address';
    }
    if (!phone.trim() || !/^\d+$/.test(phone)) {
      validationErrors.phone = 'Please enter a valid phone number';
    }
    if (!question.trim()) {
      validationErrors.question = 'Question is required';
    }

    if (Object.keys(validationErrors).length === 0) {
      setErrors({}); // Clear previous errors
      setLoading(true); // Start loading

      try {
        const response = await axios.post(
          'https://pizzerialimoneapp.com/api/contactMailSend',
          {name, email, question, phone_number: phone},
          {
            headers: {
              Authorization: `Bearer ${apiToken}`,
            },
          },
        );

        if (response.data.status === 'success') {
          setIsThankYouVisible(true);
        } else {
          Toast.show({
            type: 'error',
            text1: response.data.message || "Couldn't send your request",
          });
        }
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Something went wrong. Please try again later.',
        });
        console.error('Error sending request', error);
      } finally {
        setLoading(false); // Stop loading
      }
    } else {
      setErrors(validationErrors); // Set validation errors
    }
  };

  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <View style={{flex: 1, marginTop: top}}>
        <Header title={'Contact Us'} backButton />

        <ScrollView
          style={styles.container}
          contentContainerStyle={{flexGrow: 1}}>
          <View style={styles.content}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor={'#7D7F88'}
              value={name}
              onChangeText={text => setName(text)}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor={'#7D7F88'}
              keyboardType="email-address"
              value={email}
              onChangeText={text => setEmail(text)}
            />
            {errors.email && (
              <Text style={styles.errorText}>{errors.email}</Text>
            )}

            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor={'#7D7F88'}
              keyboardType="numeric"
              value={phone}
              onChangeText={text => setPhone(text)}
            />
            {errors.phone && (
              <Text style={styles.errorText}>{errors.phone}</Text>
            )}

            <Text style={styles.label}>Question</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Write here your question..."
              placeholderTextColor={'#7D7F88'}
              multiline={true}
              numberOfLines={4}
              value={question}
              onChangeText={text => setQuestion(text)}
            />
            {errors.question && (
              <Text style={styles.errorText}>{errors.question}</Text>
            )}

            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleSubmit}>
              {loading ? (
                <ActivityIndicator color="#fff" style={{paddingVertical: 5}} />
              ) : (
                <Text style={styles.completeButtonText}>Submit</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
        <Modal
          visible={isThankYouVisible}
          transparent
          animationType="slide"
          onRequestClose={() => {
            setIsThankYouVisible(false);
            navigation.goBack(); // Go back when modal is closed
          }}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalText}>
                Thank you! Your request was sent successfully.
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setIsThankYouVisible(false);
                  navigation.goBack();
                }}
                style={styles.completeButton}>
                <Text style={styles.completeButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginTop: 20,
    fontFamily: 'Helvetica-Bold',
  },
  input: {
    backgroundColor: '#F4FBFF',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 10,
    fontSize: 12,
    color: '#333',
    borderColor: '#FFCD00',
    marginTop: 5,
    borderWidth: 1,
    fontFamily: 'Helvetica',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 5,
  },
  completeButton: {
    backgroundColor: '#000',
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    alignSelf: 'center',
    width: '90%',
  },
  completeButtonText: {
    fontFamily: 'Helvetica-Bold',
    color: '#fff',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
});

export default ContactUs;
