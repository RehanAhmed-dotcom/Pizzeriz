import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator, // Import ActivityIndicator for loader
} from 'react-native';
import React, {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import Header from '../../components/Header';
import {setLoading} from '../../redux/userSlice';
import axios from 'axios';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ScrollView} from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';

const ForgotPassword = () => {
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false); // Add loading state

  const validateEmail = email => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSend = async () => {
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    setEmailError('');
    setLoading(true); // Set loading to true when sending request

    try {
      await axios.post('https://pizzerialimoneapp.com/api/forgot', {email});
      navigation.navigate('Verification', {email});
      Toast.show({
        type: 'success',
        text1: 'Code Sent!',
        text2: 'we have sent a verification code to your email',
        topOffset: 60,
      });
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false); // Reset loading state after the request
    }
  };

  const handleError = error => {
    if (error.response && error.response.status === 404) {
      setEmailError("We can't find a user with that e-mail address.");
    } else {
      setEmailError('An unexpected error occurred. Please try again later.');
    }
    console.error(error.message);
  };

  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  return (
    <Wrapper behavior="padding" style={styles.wrapper}>
      <View style={[styles.container, {marginTop: top}]}>
        <Header title="Forgot Password" backButton />
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.instructions}>
            Enter your email so we can send you a code to reset your password
          </Text>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.input}>
              <Image
                source={require('../../assets/icons/Profile.png')}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.textInput}
                placeholder="Enter your email"
                placeholderTextColor="#999"
                keyboardType="email-address"
                onChangeText={setEmail}
                value={email}
                autoCapitalize="none"
              />
            </View>
            {emailError ? (
              <Text style={styles.errorText}>{emailError}</Text>
            ) : null}
          </View>
          <View style={styles.flexGrow}></View>
          <TouchableOpacity
            style={styles.button}
            onPress={handleSend}
            disabled={loading}>
            {loading ? ( // Show loader or button text based on loading state
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Continue</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
  },
  content: {
    flexGrow: 1,
    width: '100%',
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructions: {
    marginTop: 100,
    textAlign: 'center',
    marginBottom: 20,
    color: '#000',
    fontSize: 14,
    fontFamily: 'Helvetica',
    lineHeight: 24,
  },
  inputContainer: {
    width: '100%',
    paddingBottom: 20,
    marginTop: 50,
  },
  label: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 14,
    color: '#000',
    marginBottom: 5,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    borderColor: '#FCCE01',
    borderWidth: 1,
    height: 48,
    backgroundColor: '#F4FBFF',
    paddingHorizontal: 10,
  },
  inputIcon: {
    width: 20,
    height: 20,
    marginLeft: 10,
    marginRight: 5,
  },
  textInput: {
    flex: 1,
    height: 40,
    color: '#000',
    fontFamily: 'Helvetica',
    fontSize: 12,
  },
  errorText: {
    color: 'red',
    marginTop: 10,
    marginLeft: 10,
  },
  flexGrow: {
    flex: 1,
  },
  button: {
    width: '90%',
    paddingVertical: 15,
    backgroundColor: '#000000',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 50,
    borderColor: '#FCCE01',
    marginBottom: 20,
  },
  buttonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Helvetica-Bold',
  },
});

export default ForgotPassword;
