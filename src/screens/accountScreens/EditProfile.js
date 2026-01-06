import React, {useState} from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  ImageBackground,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import Header from '../../components/Header';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import axios from 'axios';
import ImagePicker from 'react-native-image-crop-picker';
import {setUser} from '../../redux/userSlice';
import Toast from 'react-native-toast-message';
import {PostAPiwithToken} from '../../api/Api';
import Entypo from 'react-native-vector-icons/Entypo';
import Feather from 'react-native-vector-icons/Feather';

const EditProfile = () => {
  const email = useSelector(state => state?.user?.user?.email);
  const phone = useSelector(state => state?.user?.user?.phone_no);
  const address = useSelector(state => state?.user?.user?.address);
  const image = useSelector(state => state?.user?.user?.image);
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(image);
  // ? {uri: image} : require('../../assets/img/ProfileImg.png'),
  const [emailInput, setEmailInput] = useState(email || '');
  const [phoneInput, setPhoneInput] = useState(phone || '');
  const [addressInput, setAddressInput] = useState(address || '');
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {top} = useSafeAreaInsets();
  // console.log(profileImage);
  const PickImage = () => {
    ImagePicker.openPicker({
      width: 300,
      height: 400,
      cropping: true,
    }).then(image => {
      setProfileImage(image.path);
      console.log('image from picker', image);
    });
  };
  async function handleUpdate() {
    setLoading(true);

    try {
      const formData = new FormData();
      // console.log(profileImage)
      // formData.append('email', emailInput);
      formData.append('phone_no', phoneInput);
      formData.append('address', addressInput);
      if (profileImage) {
        formData.append('image', {
          uri: profileImage,
          type: 'image/jpeg',
          name: `image-${new Date().toISOString()}.jpg`,
        });
      }

      const payload = {
        url: 'edit', // URL for the API endpoint
        Token: apiToken, // The token from Redux store
      };

      const response = await PostAPiwithToken(payload, formData);
      console.log('Response from server:', response);

      if (response && response.status === 'success') {
        const {api_token} = response.userdata;
        dispatch(setUser({...response.userdata, api_token}));
        console.log(response);

        Toast.show({
          type: 'success',
          text1: response.message,
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: response.message,
        });
        throw new Error(response.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error during editing profile:', error);
      if (error.response) {
        console.error('Error Response:', error.response.data);
        console.error('Error Status:', error.response.status);
      }
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }

  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;

  return (
    <Wrapper behavior="padding" style={{flex: 1}}>
      <View style={{flex: 1, marginTop: top}}>
        <Header title="Edit Profile" backButton />

        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.content}>
            <View style={styles.imageContainer}>
              <ImageBackground
                source={{uri: profileImage}}
                borderRadius={100}
                style={styles.profileImage}>
                <TouchableOpacity
                  onPress={() => {
                    PickImage();
                  }}
                  style={[
                    {
                      borderRadius: 100,
                      backgroundColor: 'rgba(0,0,0,.4)',
                      flex: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                    },
                  ]}>
                  <Feather name="camera" size={34} color="white" />
                </TouchableOpacity>
              </ImageBackground>
            </View>

            <View style={styles.infoContainer}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputContainer}>
                <View style={styles.input}>
                  <ImageBackground
                    source={require('../../assets/icons/Profile.png')}
                    style={styles.inputIcon}></ImageBackground>
                  <TextInput
                    style={{color: '#1A1E25', width: '100%', flex: 1}}
                    value={emailInput}
                    onChangeText={setEmailInput}
                    placeholder="Enter email"
                    readOnly
                  />
                </View>
              </View>

              <Text style={styles.label}>Phone</Text>
              <View style={styles.inputContainer}>
                <View style={styles.input}>
                  <Image
                    source={require('../../assets/icons/Phone.png')}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={{color: '#1A1E25'}}
                    value={phoneInput}
                    onChangeText={setPhoneInput}
                    placeholder="Enter phone number"
                  />
                </View>
              </View>

              <Text style={styles.label}>Address</Text>
              <View style={styles.inputContainer}>
                <View style={styles.input}>
                  <Entypo name={'location-pin'} color={'#FFCD00'} size={30} />

                  <TextInput
                    style={{color: '#1A1E25'}}
                    value={addressInput}
                    onChangeText={setAddressInput}
                    placeholder="Enter address"
                    placeholderTextColor={'gray'}
                  />
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.changePasswordButton}
              onPress={handleUpdate}>
              {loading ? (
                // Show loader while loading
                <ActivityIndicator
                  size="small"
                  color="#fff"
                  style={{padding: 5}}
                />
              ) : (
                <Text style={styles.changePasswordText}>Update</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  imageContainer: {
    marginTop: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 0.5,
    borderColor: '#FFCD00',
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 50,
    padding: 5,
  },
  editIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  infoContainer: {
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 15,
    borderColor: '#FFCD00',
    borderWidth: 1,
    borderRadius: 30,
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
    fontFamily: 'Helvetica-Bold',
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    paddingVertical: 5,
  },
  inputPhone: {
    padding: 15,
  },
  inputIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  settingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    backgroundColor: '#fff',
    marginBottom: 20,
    borderRadius: 10,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    marginLeft: 20,
    fontFamily: 'Helvetica-Bold',
  },
  toggle: {
    marginLeft: 'auto',
  },
  nextIcon: {
    width: 20,
    height: 20,
    marginRight: 20,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  changePasswordButton: {
    backgroundColor: '#000',
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
    marginVertical: 20,
    borderColor: '#FFCD00',
    borderWidth: 1,
  },
  changePasswordText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
  },
  logoutButton: {
    borderRadius: 5,
    paddingVertical: 5,
    alignItems: 'center',
  },
  logoutText: {
    color: 'red',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
  },
});

export default EditProfile;
