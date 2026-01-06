import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import Header from '../../components/Header';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import {useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import {PostAPiwithToken} from '../../api/Api';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
const Questions = () => {
  const user = useSelector(state => state?.user?.user);
  console.log('user', user);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(user?.email);
  const [phone, setPhone] = useState(user?.phone_no);
  const [issueDescription, setIssueDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const api_token = useSelector(state => state?.user?.user?.api_token);
  const [ismodalvisible, setismodalvisible] = useState(false);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [issueDescriptionError, setIssueDescriptionError] = useState('');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateFields = () => {
    let isValid = true;

    // Name Validation
    if (!name) {
      setNameError('Please enter your name');
      isValid = false;
    } else {
      setNameError('');
    }

    // Email Validation
    if (!email) {
      setEmailError('Please enter your email');
      isValid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    } else {
      setEmailError('');
    }

    // Phone Validation
    if (!phone) {
      setPhoneError('Please enter your phone number');
      isValid = false;
    } else {
      setPhoneError('');
    }

    // Issue Description Validation
    if (!issueDescription) {
      setIssueDescriptionError('Please describe the issue');
      isValid = false;
    } else {
      setIssueDescriptionError('');
    }

    return isValid;
  };
  const [IsLoading, setIsLoading] = useState(false);
  const handleSubmit = () => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone_number', phone);
    formData.append('question', issueDescription);

    // setIsLoading(true);

    PostAPiwithToken({url: 'addquestion', Token: api_token}, formData)
      .then(res => {
        // console.log('response', res);

        if (res.status === 'success') {
          setIsLoading(false);
          setismodalvisible(true);
          // navigation.goBack();
          Toast.show({
            type: 'success',
            text1: 'Order Issue submitted',
          });
          // console.log('response', res);
        } else {
          // Handle error
          setIsLoading(false);

          Toast.show({
            type: 'error',
            text1: 'Error submitting the order issue',
            text2: 'Please try again later.',
          });
          // console.log('Error deleting service:', res.message);
        }
      })
      .catch(err => {
        console.log('API error', err);
        setIsLoading(false);
      });
  };
  const {top} = useSafeAreaInsets();
  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <View style={{flex: 1, marginTop: top}}>
        <ScrollView style={styles.container}>
          <Header title={'Submit Question'} backButton />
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

            <Text style={styles.label}>What issue are you experiencing?</Text>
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
          </View>
          <TouchableOpacity
            disabled={IsLoading}
            style={styles.submitButton}
            onPress={handleSubmit}>
            {loading ? (
              <ActivityIndicator color="#fff" style={{paddingVertical: 5}} />
            ) : (
              <>
                {IsLoading ? (
                  <ActivityIndicator
                    color="#fff"
                    style={{paddingVertical: 5}}
                  />
                ) : (
                  <Text style={styles.submitButtonText}>Submit</Text>
                )}
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
      <Modal animationType="slide" transparent={true} visible={ismodalvisible}>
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
  errorText: {
    color: 'red',
    fontSize: 12,
    marginBottom: 10,
  },
  submitButton: {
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
  submitButtonText: {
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

export default Questions;
