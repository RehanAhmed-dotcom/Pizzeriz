import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator, // Import ActivityIndicator for loader
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import OTPTextInput from 'react-native-otp-textinput';
import Header from '../../components/Header';
import {setError, setLoading} from '../../redux/userSlice';
import axios from 'axios';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
const TIMER_DURATION = 60; // 1 minute in seconds

export default function Verification({route}) {
  const {email} = route.params; // Destructure email from route params
  const navigation = useNavigation();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false); // Add loading state
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(TIMER_DURATION); // Initialize timer

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(prev => prev - 1), 1000);
      return () => clearInterval(interval); // Clear interval on unmount
    }
  }, [timer]);

  const handleResendCode = async () => {
    setLoading(true);
    setError(''); // Reset error message
    try {
      await axios.post('https://pizzerialimoneapp.com/api/forgot', {
        email: email,
      });
      setTimer(TIMER_DURATION); // Reset the timer
      console.log('Code sent again');
    } catch (error) {
      setError('Failed to resend code');
      console.error('Error:', error.message);
    } finally {
      setLoading(false);
    }
  };
  const handleVerify = async () => {
    if (code === '') {
      setError('Enter code first');
      return;
    } else {
      setLoading(true); // Set loading to true when starting verification
      try {
        const response = await axios.post(
          'https://pizzerialimoneapp.com/api/confirm-code',
          {
            email: email,
            pin: code,
          },
        );
        Toast.show({
          type: 'success',
          text1: 'Verified',
          text2: 'your identity has been verified',
          topOffset: 60,
        });
        console.log('Response:', response.data); // Log the response data
        navigation.navigate('ResetPassword', {code, email});
      } catch (error) {
        setError(error.message);
        console.error('Error:', error.message); // Log the error message
      } finally {
        setLoading(false); // Reset loading state after the request
      }
    }
  };

  const {top} = useSafeAreaInsets();
  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <View style={[styles.container, {marginTop: top}]}>
        <Header title={'Forgot Password'} backButton />
        <View style={styles.content}>
          <Text style={styles.instructions}>Code sent to your email.</Text>
          <Text style={styles.instructions2}>
            {timer > 0
              ? `This code will expire in 0:${timer < 10 ? `0${timer}` : timer}`
              : 'Code expired'}
          </Text>
          {/* OTP input and other UI */}
          <OTPTextInput
            tintColor="#FCCE01"
            style={styles.otpInput}
            textInputStyle={styles.otpTextInput}
            handleTextChange={code => setCode(code)}
            offTintColor="#ccc"
          />

          {error ? <Text style={styles.errortext}>{error}</Text> : null}
          <View style={styles.flexGrow}></View>
          {timer === 0 && (
            <TouchableOpacity
              onPress={handleResendCode}
              style={styles.resendButton}>
              <Text style={styles.buttonAgain}>Send Again</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.button}
            onPress={handleVerify}
            disabled={loading} // Disable button when loading
          >
            {loading ? ( // Show loader or button text based on loading state
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Verify</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructions: {
    marginTop: 100,
    textAlign: 'center',
    marginBottom: 10,
    color: '#000',
    fontFamily: 'Helvetica',
    fontSize: 16,
    lineHeight: 24,
  },
  errortext: {
    color: 'red',
    marginTop: 10,
    marginLeft: 10,
    fontFamily: 'Helvetica',
  },
  instructions2: {
    textAlign: 'center',
    marginBottom: 80,
    color: '#000',
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Helvetica',
  },
  flexGrow: {
    flex: 1,
  },
  otpInput: {
    borderColor: '#FCCE01',
    borderRadius: 50,
    paddingLeft: 30,
    borderWidth: 1,
    margin: 5,
    height: 70,
    width: 70,
    backgroundColor: '#F4FBFF',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Helvetica-Bold',
  },
  otpTextInput: {
    textAlign: 'center',
    fontSize: 16,
    color: '#000',
    fontFamily: 'Helvetica-Bold',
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
    marginBottom: 40,
  },
  buttonAgain: {
    marginBottom: 10,
  },
  buttonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Helvetica-Bold',
  },
});
