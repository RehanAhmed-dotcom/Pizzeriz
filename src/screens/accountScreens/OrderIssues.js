import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Modal,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import Header from '../../components/Header';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import {useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
const OrderIssues = () => {
  const [receiptImage, setReceiptImage] = useState(null);
  const [orderImage, setOrderImage] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const navigation = useNavigation();
  const api_token = useSelector(state => state?.user?.user?.api_token);
  const [loading, setLoading] = useState(false);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const [ismodalvisible, setismodalvisible] = useState(false);

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [cardNumberError, setCardNumberError] = useState('');
  const [issueDescriptionError, setIssueDescriptionError] = useState('');
  const [receiptImageError, setReceiptImageError] = useState('');
  const [orderImageError, setOrderImageError] = useState('');

  const handleImagePicker = setImage => {
    const options = {
      mediaType: 'photo',
      maxWidth: 300,
      maxHeight: 300,
      quality: 1,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {
        const source = {uri: response.assets[0].uri};
        setImage(source);
      }
    });
  };
  const validateFields = () => {
    let isValid = true;
    if (!name) {
      setNameError('Please enter your name');
      isValid = false;
    } else {
      setNameError('');
    }
    if (!email) {
      setEmailError('Please enter your email');
      isValid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    } else {
      setEmailError('');
    }

    if (!phone) {
      setPhoneError('Please enter your phone number');
      isValid = false;
    } else {
      setPhoneError('');
    }
    if (!cardNumber) {
      setCardNumberError('Please enter your card number');
      isValid = false;
    } else {
      setCardNumberError('');
    }
    if (!issueDescription) {
      setIssueDescriptionError('Please describe the issue');
      isValid = false;
    } else {
      setIssueDescriptionError('');
    }
    if (!receiptImage) {
      setReceiptImageError('Please upload a receipt image');
      isValid = false;
    } else {
      setReceiptImageError('');
    }
    if (!orderImage) {
      setOrderImageError('Please upload an order image');
      isValid = false;
    } else {
      setOrderImageError('');
    }
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateFields()) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone_number', phone);
    formData.append('card_number', cardNumber);
    formData.append('description', issueDescription);
    formData.append('complete_image', {
      uri: receiptImage.uri,
      type: 'image/jpeg',
      name: 'receipt.jpg',
    });
    formData.append('order_image', {
      uri: orderImage.uri,
      type: 'image/jpeg',
      name: 'order.jpg',
    });

    try {
      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/addorder',
        formData,
        {
          headers: {
            Authorization: `Bearer ${api_token}`,
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      console.log('response of order issue api ', response);
      if (response.data.status === 'success') {
        console.log(response.data.message);

        setismodalvisible(true);
        Toast.show({
          type: 'success',
          text1: response.data.message || 'Order Issue submitted successfully',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error submitting the order issue',
          text2: response.data.message || 'Please try again later.',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Submission Failed',
        text2: 'Failed to submit order issue. Please try again later.',
      });
      console.error('Failed to submit order issue:', error);
    } finally {
      setLoading(false);
    }
  };

  const {top} = useSafeAreaInsets();
  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <View style={{flex: 1, marginTop: top}}>
        <ScrollView style={styles.container}>
          <Header title={'Order Issues'} backButton />
          <View style={styles.content}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              value={name}
              onChangeText={setName}
              placeholderTextColor={'grey'}
            />
            {nameError ? (
              <Text style={styles.errorText}>{nameError}</Text>
            ) : null}

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              value={email}
              autoCapitalize="none"
              onChangeText={setEmail}
              placeholderTextColor={'grey'}
            />
            {emailError ? (
              <Text style={styles.errorText}>{emailError}</Text>
            ) : null}

            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              value={phone}
              onChangeText={setPhone}
              placeholderTextColor={'grey'}
              keyboardType="numeric"
            />
            {phoneError ? (
              <Text style={styles.errorText}>{phoneError}</Text>
            ) : null}

            <Text style={styles.label}>
              Card Number
              <Text style={{fontSize: 10, fontWeight: 500}}>
                {' '}
                (Last 4 digits of payment card)
              </Text>
            </Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Please enter the last 4 digits of payment card used to place
                order"
              value={cardNumber}
              onChangeText={setCardNumber}
              placeholderTextColor={'grey'}
              maxLength={4}
            />
            {cardNumberError ? (
              <Text style={styles.errorText}>{cardNumberError}</Text>
            ) : null}

            <Text style={styles.label}>
              What issue are you having with your order?
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe the issue"
              multiline={true}
              numberOfLines={4}
              value={issueDescription}
              onChangeText={setIssueDescription}
              placeholderTextColor={'grey'}
            />
            {issueDescriptionError ? (
              <Text style={styles.errorText}>{issueDescriptionError}</Text>
            ) : null}

            <Text style={styles.label}>Upload Receipt of the Order</Text>
            <TouchableOpacity
              style={styles.imagePicker}
              onPress={() => handleImagePicker(setReceiptImage)}>
              {receiptImage ? (
                <Image source={receiptImage} style={styles.imagePreview} />
              ) : (
                <>
                  <Image
                    source={require('../../assets/icons/Upload.png')}
                    style={styles.uploadIcon}
                  />
                  <Text style={styles.uploadText}>Upload Receipt</Text>
                </>
              )}
            </TouchableOpacity>
            {receiptImageError ? (
              <Text style={styles.errorText}>{receiptImageError}</Text>
            ) : null}

            <Text style={styles.label}>
              Please provide picture of order if it is incorrect, incomplete, or
              any additional issues with order
            </Text>
            <TouchableOpacity
              style={styles.imagePicker}
              onPress={() => handleImagePicker(setOrderImage)}>
              {orderImage ? (
                <Image source={orderImage} style={styles.imagePreview} />
              ) : (
                <>
                  <Image
                    source={require('../../assets/icons/Upload.png')}
                    style={styles.uploadIcon}
                  />
                  <Text style={styles.uploadText}>Upload Picture</Text>
                </>
              )}
            </TouchableOpacity>
            {orderImageError ? (
              <Text style={styles.errorText}>{orderImageError}</Text>
            ) : null}
          </View>
          <TouchableOpacity
            style={styles.completeButton}
            onPress={handleSubmit}>
            {loading ? (
              <ActivityIndicator color="#fff" style={{paddingVertical: 5}} />
            ) : (
              <Text style={styles.completeButtonText}>Submit</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
        <Modal
          animationType="slide"
          transparent={true}
          visible={ismodalvisible}>
          <View style={styles.modalbalc}>
            <View style={styles.modalView}>
              <Image
                source={require('../../assets/img/LetterLogo.png')}
                style={styles.logo}
              />
              <Text style={styles.text}>
                We will get back to you {'\n'}within 48-72 hours
              </Text>
              <Text style={styles.thankutext}>Thank You</Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() => {
                  navigation.goBack();
                }}>
                <Text style={styles.buttonText}>Ok</Text>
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
    padding: 20,
    marginBottom: '30%',
  },
  errorText: {color: 'red', fontSize: 12, marginBottom: 10},

  label: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
    marginBottom: 10,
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
    marginBottom: 10,
    borderWidth: 1,
    fontFamily: 'Helvetica',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
    fontFamily: 'Helvetica',
  },
  imagePicker: {
    height: 150,
    backgroundColor: '#F4FBFF',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCC',
    marginBottom: 20,
  },
  uploadIcon: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  uploadText: {
    fontSize: 12,
    color: '#888',
    fontFamily: 'Helvetica',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  completeButton: {
    width: '90%',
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
    bottom: '2%',
  },
  completeButtonText: {
    fontFamily: 'Helvetica-Bold',
    color: '#fff',
    fontSize: 16,
  },

  modalbalc: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    width: wp(90),
    paddingVertical: wp(6),
    backgroundColor: 'white',
    elevation: 4,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: wp(70),
    height: wp(20),
    resizeMode: 'contain',
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 24,
    marginTop: wp(3),
    color: 'black',
  },
  thankutext: {
    fontSize: 30,
    textAlign: 'center',
    // lineHeight: 30,
    marginTop: wp(5),
    color: 'black',
    fontFamily: 'Goodlife-Brush',
  },
  button: {
    paddingVertical: 15,
    backgroundColor: '#000000',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    width: '90%',
    alignSelf: 'center',
    borderColor: '#FCCE01',
    // marginBottom: 10,
    marginTop: wp(8),
  },
  buttonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontFamily: 'Helvetica-Bold',
  },
});

export default OrderIssues;
