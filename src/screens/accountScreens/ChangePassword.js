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
  ActivityIndicator, // Import ActivityIndicator
} from 'react-native';
import React, {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import Header from '../../components/Header';
import Feather from 'react-native-vector-icons/Feather';
import {setError, setLoading} from '../../redux/userSlice';
import axios from 'axios';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import {useSelector} from 'react-redux';
import Entypo from 'react-native-vector-icons/Entypo';

export default function ChangePassword({route}) {
  // const { code, email } = route.params;

  const navigation = useNavigation();
  const [eye, setEye] = useState(false);
  const [oldPassword, setOldPassword] = useState();
  const [password, setPassword] = useState();
  const [password_confirmation, setPassword_confirmation] = useState();
  const [loading, setLoading] = useState(false); // Loading state
  const [error, setError] = useState(''); // Loading state
  const apiToken = useSelector(state => state?.user?.user?.api_token);

  const handleReset = async () => {
    if (!oldPassword || !password || !password_confirmation) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);

    try {
      console.log('Sending request with:', {
        old_password: oldPassword,
        password: password,
        password_confirmation: password_confirmation,
      });

      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/changePassword',
        {
          old_password: oldPassword,
          password: password,
          password_confirmation: password_confirmation,
        },
        {
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
        },
      );

      // Check the response status code
      if (response.status >= 200 && response.status < 300) {
        // Handle the response based on status in the response body
        if (response.data.status === 'success') {
          console.log('Password reset successful, navigating to profile');
          setError(false);
          Toast.show({
            type: 'success',
            text1: response.data.message,
          });
          navigation.goBack();
        } else if (response.data.status === 'error') {
          console.log(response.data.message);

          // Handle the incorrect old password message
          Toast.show({
            type: 'error',
            text1:
              response.data.message.old_password[0] || 'Password reset failed', // Access the specific error message
          });
          setLoading(false);
        }
      } else {
        // Handle unexpected HTTP errors (non-2xx status codes)
        console.error('Unexpected status code:', response.status);
        throw new Error('Unexpected response status code');
      }
    } catch (error) {
      // This handles errors such as network issues, or a non-2xx response
      console.error('Error during password reset:', error);
      // Check if the error is from an Axios response (error.response)
      if (error.response) {
        console.error('Response error:', error.response.data);
        Toast.show({
          type: 'error',
          text1: error.response.data.message.password
            ? error.response.data.message.password[0]
            : 'Incorrect old password.',
        });
      } else {
        // If there's no response (e.g., network issues), handle the error
        Toast.show({
          type: 'error',
          text1: error.message || 'An error occurred, please try again.',
        });
      }
      setLoading(false);
    }
  };

  const {top} = useSafeAreaInsets();
  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <View style={[styles.container, {marginTop: top}]}>
        <StatusBar backgroundColor="#fff" barStyle="dark-content" />
        <Header title={'Change Password'} backButton />
        <View style={styles.content}>
          <Text style={styles.instructions}>Enter old and new password</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Old Password</Text>
            <View style={styles.input}>
              <Entypo
                name={'key'}
                color={'#FFCD00'}
                size={20}
                style={{marginLeft: 10, margin: 10}}
              />
              <TextInput
                style={styles.textInput}
                placeholder="Enter old password"
                placeholderTextColor="#999"
                secureTextEntry={!eye}
                onChangeText={setOldPassword}
              />
              <TouchableOpacity
                style={{paddingRight: 10}}
                onPress={() => {
                  setEye(!eye);
                }}>
                <Feather name={eye ? 'eye' : 'eye-off'} size={18} />
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>New Password</Text>
            <View style={styles.input}>
              <Entypo
                name={'key'}
                color={'#FFCD00'}
                size={20}
                style={{marginLeft: 10, margin: 10}}
              />
              <TextInput
                style={styles.textInput}
                placeholder="Enter new password"
                placeholderTextColor="#999"
                secureTextEntry={!eye}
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
            {/* <View style={styles.inputContainer}> */}
            <Text style={styles.label}>Confirm New Password</Text>
            <View style={styles.input}>
              <Entypo
                name={'key'}
                color={'#FFCD00'}
                size={20}
                style={{marginLeft: 10, margin: 10}}
              />
              <TextInput
                style={styles.textInput}
                placeholder="Re-Enter your new password"
                placeholderTextColor="#999"
                secureTextEntry={!eye}
                onChangeText={setPassword_confirmation}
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
          {error && (
            <Text style={{color: 'red', marginBottom: 10}}>{error}</Text>
          )}

          <View style={styles.flexGrow}></View>

          <TouchableOpacity style={styles.button} onPress={handleReset}>
            {loading ? ( // Show loader while loading
              <ActivityIndicator
                size="small"
                color="#fff"
                style={{padding: 5}}
              />
            ) : (
              <Text style={styles.buttonText}>Update</Text>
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
    marginTop: 50,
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
    marginVertical: 5,
    marginTop: 10,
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
