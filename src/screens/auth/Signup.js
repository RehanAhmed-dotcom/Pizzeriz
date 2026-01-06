import React, {useState, useRef} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {registerUser} from '../../redux/actions';
import {ActivityIndicator} from 'react-native';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import PhoneInput from 'react-native-phone-number-input';
import {useNavigation} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {setUser} from '../../redux/userSlice';
import Entypo from 'react-native-vector-icons/Entypo';
import BouncyCheckbox from 'react-native-bouncy-checkbox';

export default function Signup() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [eye, setEye] = useState(false);
  const phoneInput = useRef(null);
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [addressError, setAddressError] = useState('');
  // console.log(address);

  const [password, setPassword] = useState('');
  const [phone_no, setPhone_no] = useState('');

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [apiError, setApiError] = useState('');

  const {error} = useSelector(state => state.user);
  const [loading, setLoading] = useState(false);
  const [toggleCheckBox1, setToggleCheckBox1] = useState(false);
  console.log('tooglebox', toggleCheckBox1);
  const handleToggleCheckBox1 = newValue => {
    setToggleCheckBox1(newValue);
  };
  const validateEmail = () => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError('Email is required');
      return false;
    } else if (!emailPattern.test(email)) {
      setEmailError('Please enter a valid email');
      return false;
    } else {
      setEmailError('');
      return true;
    }
  };
  const validateAddress = () => {
    if (!address) {
      setAddressError('Address is required');
      return false;
    } else {
      setAddressError('');
      return true;
    }
  };
  const validatePassword = () => {
    const passwordPattern = /^(?=.*[0-9])(?=.*[!@#$%^&*])/;
    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters long');
      return false;
    } else if (!passwordPattern.test(password)) {
      setPasswordError('Password must contain a number and special character');
      return false;
    } else {
      setPasswordError('');
      return true;
    }
  };

  const validatePhone = () => {
    if (!phone_no) {
      setPhoneError('Phone number is required');
      return false;
    } else {
      setPhoneError('');
      return true;
    }
  };
  const handleSignup = () => {
    if (
      validateEmail() &&
      validatePassword() &&
      validatePhone()
      // &&
      // validateAddress()
    ) {
      setLoading(true); // Start loading
      dispatch(
        registerUser({
          email,
          password,
          phone_no,
          address,
          notificationStatus: toggleCheckBox1 === true ? 1 : 0,
        }),
      )
        .then(response => {
          console.log('response of register', response);

          setLoading(false); // End loading
          if (response.meta.requestStatus === 'fulfilled') {
            console.log('fafad-------', response);
            const {api_token} = response.payload.userdata; // Adjust based on actual response structure
            dispatch(setUser({...response.payload.userdata, api_token})); // Save user data and token to Redux store
            navigation.navigate('OrderMethod', {success: true});
          } else if (
            response.payload &&
            response.payload.message &&
            response.payload.message.email
          ) {
            setApiError(response.payload.message.email[0]); // Adjust to display the first error message
          }
        })
        .catch(() => {
          setLoading(false); // End loading on error
        });
    }
  };
  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
  const {top} = useSafeAreaInsets();
  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <View style={{flex: 1, marginTop: top}}>
        <ScrollView contentContainerStyle={[styles.container, {}]}>
          <View style={styles.heading}>
            <Image
              source={require('../../assets/img/LetterLogo.png')}
              style={styles.headingImage}
            />
            <Text style={styles.boldText}>
              Pizzeria Limone Loyal Customers Club
            </Text>
            <Text style={styles.headingText}>
              Sign up to be the first to know about our new items, promotions
              and Special discounts coming!!
            </Text>
          </View>
          <View style={styles.content}>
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
                  value={email}
                  onChangeText={setEmail}
                  onBlur={validateEmail}
                  autoCapitalize="none"
                />
              </View>
              {emailError ? (
                <Text style={styles.errorText}>{emailError}</Text>
              ) : null}
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.input}>
                <Entypo
                  name={'key'}
                  color={'#FFCD00'}
                  size={20}
                  style={{marginLeft: 10, marginRight: 10}}
                />

                <TextInput
                  style={styles.textInput}
                  placeholder="Insert your password here"
                  placeholderTextColor="#999"
                  secureTextEntry={!eye}
                  value={password}
                  onChangeText={setPassword}
                  onBlur={validatePassword}
                />
                <TouchableOpacity
                  style={{paddingRight: 10}}
                  onPress={() => setEye(!eye)}>
                  <Feather name={eye ? 'eye' : 'eye-off'} size={18} />
                </TouchableOpacity>
              </View>
              {passwordError ? (
                <Text style={styles.errorText}>{passwordError}</Text>
              ) : null}
            </View>
            {/* <View style={styles.inputContainer}>
              <Text style={styles.label}>Address</Text>
              <View style={styles.input}>
                <Entypo
                  name={'location-pin'}
                  color={'#FFCD00'}
                  size={25}
                  style={{marginLeft: 10, marginRight: 10}}
                />

                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your address"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  value={address}
                  onChangeText={setAddress}
                  onBlur={validateAddress}
                />
              </View>
              {addressError ? (
                <Text style={styles.errorText}>{addressError}</Text>
              ) : null}
            </View> */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Phone number</Text>
              <PhoneInput
                ref={phoneInput}
                defaultValue={phone_no}
                defaultCode="US"
                layout="first"
                onChangeText={setPhone_no}
                onChangeFormattedText={setPhone_no}
                placeholder="Enter Number"
                placeholderTextColor="black"
                // containerStyle={styles.phoneInputContainer}
                // textContainerStyle={styles.phoneTextContainer}
                // textInputStyle={styles.phoneTextInput}
                // codeTextStyle={styles.phoneCodeText}
                // textInputProps={{
                //   placeholder: 'Enter your Phone Number',
                //   placeholderTextColor: '#999',
                //   fontSize: 14,
                //   height: '100%',
                // }}
                containerStyle={{
                  borderColor: '#FCCE01',
                  borderWidth: 1,
                  borderRadius: 30,
                  backgroundColor: '#F4FBFF',
                  alignSelf: 'center',
                  height: 48,
                  marginTop: wp(2),
                  elevation: 4,
                  width: wp(90),
                }}
                textContainerStyle={{
                  width: wp(90),
                  backgroundColor: '#F4FBFF',
                  flex: 1,
                  color: 'black',
                  height: 44,
                  borderRadius: 30,
                  right: 2,
                }}
                textInputStyle={{
                  color: 'black',
                  // fontFamily: fonts.Regular,
                  // placeholderTextColor: 'black',
                }}
                codeTextStyle={{
                  color: 'black',
                  height: 44,
                  paddingTop: wp(3),
                  // fontFamily: fonts.Regular,
                }}
                textInputProps={{
                  placeholder: 'Input Number',
                  placeholderTextColor: 'black',
                  // fontFamily: fonts.Regular,
                  height: 44,
                  fontSize: 14,
                  // backgroundColor: 'red',
                }}
              />
              {phoneError ? (
                <Text style={styles.errorText}>{phoneError}</Text>
              ) : null}
            </View>
            {apiError && (
              <Text style={{fontSize: 12, color: 'red', alignSelf: 'center'}}>
                {apiError}
              </Text>
            )}

            <View style={[styles.rememberForgotContainer, {marginTop: -13}]}>
              <View style={styles.rememberMeContainer}>
                <View>
                  <BouncyCheckbox
                    size={Platform.OS === 'ios' ? 22 : 22}
                    fillColor="#FFCD00"
                    unFillColor="#FFFFFF"
                    // text="Remember Me"
                    isChecked={toggleCheckBox1}
                    iconStyle={{borderColor: '#FFCD00'}}
                    innerIconStyle={{borderWidth: 1}}
                    textStyle={{fontFamily: 'Helvetica'}}
                    onPress={handleToggleCheckBox1}
                    style={{marginLeft: 5, marginRight: -5}}
                  />
                </View>
                <Text style={[styles.togletext]}>
                  I agree to receive texts with Pizzeria Limone deals and
                  updates
                </Text>
              </View>
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.button}
                onPress={handleSignup}
                disabled={loading}>
                {loading ? (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                    style={{paddingVertical: 5}}
                  />
                ) : (
                  <Text style={styles.buttonText}>Create Account</Text>
                )}
              </TouchableOpacity>

              <View style={styles.loginContainer}>
                <Text style={{color: '#000', fontSize: 12}}>
                  Already have an account?{' '}
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.signupText}>Log In Now</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  heading: {
    padding: 30,
    alignItems: 'center',
  },
  headingImage: {
    width: 319,
    height: 69,
    marginBottom: 30,
  },
  boldText: {
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 10,
  },
  headingText: {
    textAlign: 'center',
    color: '#333333',
    fontSize: 12,
    lineHeight: 22,
    fontFamily: 'Helvetica',
  },
  content: {
    top: 10,
    paddingHorizontal: 20,
    width: '100%',
  },
  inputContainer: {
    width: '100%',
    paddingBottom: 20,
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
    marginHorizontal: 10,
  },
  textInput: {
    flex: 1,
    height: 40,
    color: '#000',
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  phoneInputContainer: {
    width: '100%',
    alignSelf: 'center',
    height: 48,
    borderColor: '#FCCE01',
    borderWidth: 1,
    borderRadius: 30,
    backgroundColor: '#F4FBFF',
  },
  phoneTextContainer: {
    backgroundColor: 'transparent',
    height: '100%',
  },
  phoneTextInput: {
    color: '#000',
    fontSize: 14,
    paddingVertical: 0,
  },
  phoneCodeText: {
    color: '#000',
    fontSize: 14,
    lineHeight: 13.3,
  },
  buttonContainer: {
    marginTop: '10%',
    marginBottom: 20,
  },
  button: {
    height: 60,
    backgroundColor: '#000000',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    borderColor: '#FCCE01',
    marginBottom: 20,
    width: '90%',
    alignSelf: 'center',
  },
  buttonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Helvetica-Bold',
  },

  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  signupText: {
    color: '#FCCE01',
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginLeft: 10,
  },
  rememberForgotContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // marginBottom: 40,
    // top: wp(-25),
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  CheckBox: {
    color: '#000',
  },
  rememberMeText: {
    // fontSize: 10,
    color: '#000',
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
  },
  togletext: {
    fontSize: 12,
    color: '#333333',
    fontFamily: 'Helvetica',
    marginRight: wp(6),
  },
  forgotPasswordText: {
    fontSize: 12,
    color: '#333333',
    fontFamily: 'Helvetica',
  },
});
