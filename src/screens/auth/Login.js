import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  StatusBar,
  TextInput,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import CheckBox from '@react-native-community/checkbox';
import BouncyCheckbox from 'react-native-bouncy-checkbox';
import {useDispatch, useSelector} from 'react-redux';
import {loginUser} from '../../redux/actions';
import {ScrollView} from 'react-native-gesture-handler';
import Feather from 'react-native-vector-icons/Feather';
import Toast from 'react-native-toast-message';
import SplashScreen from 'react-native-splash-screen';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Entypo from 'react-native-vector-icons/Entypo';
import {setCredentials} from '../../redux/userSlice';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';

export default function Login({route}) {
  const success = route.params?.success;
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [eye, setEye] = useState(true);
  const savedEmail = useSelector(state => state.user.email);
  const savedPassword = useSelector(state => state.user.password);
  const rememberMe = useSelector(state => state.user.toggleCheckBox);

  useEffect(() => {
    if (savedEmail && savedPassword) {
      setEmail(savedEmail);
      setPassword(savedPassword);
    }
  }, [savedEmail, savedPassword]);

  useEffect(() => {
    setToggleCheckBox(rememberMe);
    // console.log(rememberMe)
  }, [rememberMe]);

  const handleToggleCheckBox = newValue => {
    setToggleCheckBox(newValue);
    dispatch(
      setCredentials({
        email: savedEmail || email,
        password: savedPassword || password,
        toggleCheckBox: newValue,
      }),
    );
  };

  const handleToggleCheckBox1 = newValue => {
    setToggleCheckBox1(newValue);
  };
  const user = useSelector(state => state.user.isAuthenticated);
  const [toggleCheckBox, setToggleCheckBox] = useState();
  const [toggleCheckBox1, setToggleCheckBox1] = useState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loginError, setLoginError] = useState('');
  const {error} = useSelector(state => state.user);
  const [loading, setLoading] = useState(false);
  // console.log('checkbox',toggleCheckBox);

  useEffect(() => {
    if (success) {
      Toast.show({
        type: 'success',
        text1: 'Signup Successful',
        text2: 'You can now log in!',
      });
    }
  }, [success]);

  useEffect(() => {
    setTimeout(() => {
      SplashScreen.hide();
    }, 2000);
  }, []);

  useEffect(() => {
    if (user) {
      navigation.navigate('BottomNav');
    }
  }, []);

  const validateEmail = email => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
  // Login.js

  const handleLogin = () => {
    setLoading(true);
    setEmailError('');
    setLoginError('');

    // Validate email
    if (!validateEmail(email)) {
      setEmailError('Enter a valid email');
      setLoading(false);
      return;
    }

    // Validate password
    if (!password) {
      setLoginError('Password cannot be empty');
      setLoading(false);
      return;
    }

    // If toggleCheckBox is true, dispatch both setCredentials and loginUser
    if (toggleCheckBox) {
      dispatch(setCredentials({email, password, toggleCheckBox}));
      dispatch(
        loginUser({
          email,
          password,
        }),
      ).then(response => {
        setLoading(false);
        console.log('first eee', response);

        if (response.meta.requestStatus === 'fulfilled') {
          navigation.navigate('OrderMethod');
        } else if (response.meta.requestStatus === 'rejected') {
          console.log('first', response);
          const errorMessage =
            response.payload?.message || 'Invalid Email or Password';
          setLoginError(errorMessage);
        }
      });
    } else {
      // If toggleCheckBox is false, only dispatch loginUser
      dispatch(loginUser({email, password})).then(response => {
        setLoading(false);
        if (response.meta.requestStatus === 'fulfilled') {
          navigation.navigate('OrderMethod');
        } else if (response.meta.requestStatus === 'rejected') {
          const errorMessage =
            response.payload?.message || 'Invalid Email or Password';
          setLoginError(errorMessage);
        }
      });
    }
  };

  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
  const {top} = useSafeAreaInsets();

  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <View style={{flex: 1, marginTop: top}}>
        <ScrollView contentContainerStyle={[styles.container]}>
          <StatusBar backgroundColor="#fff" barStyle="dark-content" />
          <View style={styles.heading}>
            <Image
              source={require('../../assets/img/LetterLogo.png')}
              style={styles.headingImage}
            />
            <Text style={styles.boldText}>Welcome Back!</Text>
            <Text style={styles.headingText}>
              Log in to taste something new today!
            </Text>
          </View>
          <View style={styles.content}>
            {/* Email Input */}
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
                  onChangeText={text => setEmail(text)}
                  autoCapitalize="none"
                />
              </View>
              {emailError ? (
                <Text style={{color: 'red', fontSize: 12, marginLeft: 10}}>
                  {emailError}
                </Text>
              ) : null}
            </View>
            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.input}>
                <Entypo
                  name={'key'}
                  color={'#FFCD00'}
                  size={20}
                  style={{marginLeft: 10, margin: 10}}
                />

                <TextInput
                  style={styles.textInput}
                  placeholder="Insert your password here"
                  placeholderTextColor="#999"
                  secureTextEntry={eye}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity
                  style={{paddingRight: 10}}
                  onPress={() => setEye(!eye)}>
                  <Feather name={!eye ? 'eye' : 'eye-off'} size={18} />
                </TouchableOpacity>
              </View>
            </View>
            {loginError ? (
              <Text
                style={{
                  color: 'red',
                  fontSize: 12,
                  marginLeft: 10,
                  marginTop: -14,
                  alignSelf: 'center',
                }}>
                {loginError}
              </Text>
            ) : null}

            {/* Remember Me and Forgot Password */}
            <View
              style={[
                styles.rememberForgotContainer,
                {
                  marginTop: -10,
                },
              ]}>
              <View style={styles.rememberMeContainer}>
                <View>
                  <BouncyCheckbox
                    size={Platform.OS === 'ios' ? 22 : 22}
                    fillColor="#FFCD00"
                    unFillColor="#FFFFFF"
                    // text="Remember Me"
                    isChecked={toggleCheckBox}
                    iconStyle={{borderColor: '#FFCD00'}}
                    innerIconStyle={{borderWidth: 1}}
                    textStyle={{fontFamily: 'Helvetica'}}
                    onPress={handleToggleCheckBox}
                    style={{marginLeft: 5, marginRight: -5}}
                  />
                </View>
                <Text style={styles.rememberMeText}>Remember me</Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate('ForgotPassword');
                }}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <View style={styles.loginSignupContainer}>
              <TouchableOpacity
                style={styles.button}
                onPress={handleLogin}
                disabled={loading}>
                {loading ? (
                  <View style={{paddingVertical: 5}}>
                    <ActivityIndicator color="#fff" size={'small'} />
                  </View>
                ) : (
                  <Text style={styles.buttonText}>Log In</Text>
                )}
              </TouchableOpacity>
              <View style={styles.signupContainer}>
                <Text style={styles.signupText}>Don't have an account? </Text>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('Signup');
                  }}>
                  <Text style={styles.signupLinkText}>Sign Up Now</Text>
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
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingBottom: 20,
  },
  heading: {
    padding: 30,
    marginTop: 20,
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
    marginBottom: 10,
  },
  headingText: {
    textAlign: 'center',
    fontFamily: 'Helvetica',
    color: '#333333',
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
    bottom: 5,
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
    fontFamily: 'Helvetica',
    color: '#000',
    fontSize: 12,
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
  loginSignupContainer: {
    marginTop: 20,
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
  },
  buttonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontFamily: 'Helvetica-Bold',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  signupText: {
    color: '#000',
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  signupLinkText: {
    color: '#FCCE01',
    fontFamily: 'Helvetica-Bold',
  },
});
