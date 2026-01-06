import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  ScrollView, // Import ActivityIndicator
} from 'react-native';
import React, {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import Header from '../../components/Header';
import Feather from 'react-native-vector-icons/Feather';
import {setError, setLoading} from '../../redux/userSlice';
import axios from 'axios';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

export default function ResetPassword({route}) {
  const {code, email} = route.params;

  const navigation = useNavigation();
  const [eye, setEye] = useState(false);
  const [password, setPassword] = useState('');
  const [password_confirmation, setPassword_confirmation] = useState('');
  const [loading, setLoading] = useState(false); // Loading state

  const handleReset = async () => {
    if (password && password_confirmation) {
      setLoading(true); // Start loading state
      try {
        console.log('Sending request with:', {
          email: email,
          pin: code,
          password: password,
          password_confirmation: password_confirmation,
        });

        const response = await axios.post(
          'https://pizzerialimoneapp.com/api/reset',
          {
            email: email,
            pin: code,
            password: password,
            password_confirmation: password_confirmation,
          },
        );

        console.log('Response from server:', response.data);

        if (response.data.status === 'success') {
          console.log('Password reset successful, navigating to Login');
          setError(false); // Clear any previous errors
          setLoading(false); // Stop loading state
          navigation.navigate('Login'); // Navigate to Login screen
          Toast.show({
            type: 'success',
            text1: 'Password Updated!',
            text2: 'your password has been updated',
            topOffset: 60,
          });
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error!',
            text2: 'password reset failed',
            topOffset: 60,
          });
          throw new Error(response.data.message || 'Password reset failed');
        }
      } catch (error) {
        console.error('Error during password reset:', error.message);
        setError(error.message);
        setLoading(false); // Stop loading state
      }
    } else {
      Toast.show({
        type: 'error',
        text1: 'Error!',
        text2: 'enter Password and Confirm password',
        topOffset: 60,
      });
    }
  };

  const {top} = useSafeAreaInsets();
  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <ScrollView>
        <View style={[styles.container, {marginTop: top}]}>
          <StatusBar backgroundColor="#fff" barStyle="dark-content" />
          <Header title={'Forgot Password'} backButton />
          <View style={styles.content}>
            <Text style={styles.instructions}>
              Select which contact details should we use to reset your password
            </Text>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>New Password</Text>
              <View style={styles.input}>
                <Image
                  source={require('../../assets/icons/Key.png')}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter new password"
                  placeholderTextColor="#999"
                  secureTextEntry={!eye}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity
                  style={{paddingRight: 10}}
                  onPress={() => {
                    setEye(!eye);
                  }}>
                  <Feather name={eye ? 'eye' : 'eye-off'} size={18} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.inputContainer}>
              <View style={{marginTop: -30}}>
                <Text style={styles.label}>Confirm New Password</Text>
                <View style={styles.input}>
                  <Image
                    source={require('../../assets/icons/Key.png')}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Re-Enter your new password"
                    placeholderTextColor="#999"
                    secureTextEntry={!eye}
                    onChangeText={setPassword_confirmation}
                    value={password_confirmation}
                  />
                  <TouchableOpacity
                    style={{paddingRight: 10}}
                    onPress={() => {
                      setEye(!eye);
                    }}>
                    <Feather name={eye ? 'eye' : 'eye-off'} size={18} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            <View style={styles.flexGrow}></View>

            {loading ? ( // Show loader while loading
              <ActivityIndicator size="large" color="#000000" />
            ) : (
              <TouchableOpacity style={styles.button} onPress={handleReset}>
                <Text style={styles.buttonText}>Update</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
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
    marginBottom: 20,
    color: '#000',
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Helvetica',
  },
  inputContainer: {
    width: '100%',
    paddingBottom: 20,
    marginTop: 40,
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
    height: 55,
    backgroundColor: '#F4FBFF',
    paddingHorizontal: 10,
  },
  inputIcon: {
    width: 20,
    height: 20,
    marginHorizontal: 10,
    tintColor: '#FCCE01',
  },
  textInput: {
    flex: 1,
    height: 40,
    color: '#000',
    fontFamily: 'Helvetica',
    fontSize: 12,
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
    borderRadius: 30,
    borderColor: '#FCCE01',
    marginBottom: 40,
  },
  buttonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Helvetica-Bold',
  },
});
