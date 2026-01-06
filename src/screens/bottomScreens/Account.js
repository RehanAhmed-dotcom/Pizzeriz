import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  Switch,
  Platform,
  ImageBackground,
} from 'react-native';
import ImagePicker from 'react-native-image-picker';
import Header from '../../components/Header';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {logoutUser, setUser} from '../../redux/userSlice';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import Entypo from 'react-native-vector-icons/Entypo';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {PostAPiwithToken} from '../../api/Api';

const Account = () => {
  const image = useSelector(state => state?.user?.user?.image);
  const user = useSelector(state => state?.user?.user);
  console.log('user', user);
  const apiToken = useSelector(state => state?.user?.user?.api_token);
  const notificationStatusFromRedux = useSelector(
    state => state?.user?.user?.notificationStatus,
  );
  console.log('888888888888', notificationStatusFromRedux);
  const [profileImage, setProfileImage] = useState(
    image ? {uri: image} : require('../../assets/img/ProfileImg.png'),
  );
  const email = useSelector(state => state?.user?.user?.email);
  const phone = useSelector(state => state?.user?.user?.phone_no);
  const address = useSelector(state => state?.user?.user?.address);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [notifications, setNotifications] = useState(
    notificationStatusFromRedux === '1' ? true : false,
  );

  useEffect(() => {
    setNotifications(notificationStatusFromRedux === '1' ? true : false);
  }, [notificationStatusFromRedux]);

  const _notistatusAPi = async status => {
    const formdata = new FormData();
    formdata.append('status', status ? '1' : '0');

    try {
      const res = await PostAPiwithToken(
        {url: 'notificationStatus', Token: apiToken},
        formdata,
      );

      if (res.status === 'success') {
        dispatch(setUser({...res.userdata}));
        console.log('Notification status updated successfully:', res);
      } else {
        console.log('Failed to update notification status:', res);
        // Revert toggle on failure
        setNotifications(!status);
      }
    } catch (err) {
      console.error('Error updating notification status:', err);
      // Revert toggle on error
      setNotifications(!status);
    }
  };

  const handleNotification = () => {
    const newStatus = !notifications;
    setNotifications(newStatus);
    _notistatusAPi(newStatus); // Call API with updated value
  };
  const handleLogout = () => {
    Alert.alert(
      'Are you sure?',
      'Do you want to logout?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => {
            dispatch(logoutUser()), navigation.navigate('Login');
          },
        },
      ],
      {cancelable: true},
    );
  };
  const {top} = useSafeAreaInsets();

  return (
    <View style={{flex: 1, marginTop: top}}>
      <Header title="Profile" />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.content}>
         
          <View style={styles.imageContainer}>
            <ImageBackground
              source={
                user?.image
                  ? {uri: user?.image}
                  : require('../../assets/img/ProfileImg.png')
              }
              style={styles.profileImage}
              borderRadius={100}>
              <TouchableOpacity
                style={styles.editIconContainer}
                onPress={() => navigation.navigate('EditProfile')}>
                <Image
                  source={require('../../assets/icons/Edit.png')}
                  style={styles.editIcon}
                />
              </TouchableOpacity>
            </ImageBackground>
          </View>
         
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <View style={styles.input}>
                <Image
                  source={require('../../assets/icons/Profile.png')}
                  style={styles.inputIcon}
                />
                <Text style={{color: '#1A1E25'}}>{email}</Text>
              </View>
            </View>

            <Text style={styles.label}>Phone</Text>
            <View style={styles.inputContainer}>
              <View style={styles.input}>
                <Image
                  source={require('../../assets/icons/Phone.png')}
                  style={styles.inputIcon}
                />
                <Text style={{color: '#1A1E25'}}>{phone}</Text>
              </View>
            </View>
            
          </View>
          
          <View style={[styles.settingContainer, styles.shadow]}>
            <Text style={styles.settingLabel}>Notification</Text>
            <Switch
              style={[
                styles.toggle,
                {
                  transform:
                    Platform.OS === 'ios' ? [{scaleX: 0.8}, {scaleY: 0.8}] : [],
                },
              ]}
              value={notifications}
              onValueChange={handleNotification}
              trackColor={{false: '#767577', true: '#FCCE01'}}
              thumbColor={notifications ? '#FCCE01' : '#f4f3f4'}
            />
          </View>
          
          <TouchableOpacity
            style={[styles.settingContainer, styles.shadow]}
            onPress={() => navigation.navigate('Rewards')}>
            <Text style={styles.settingLabel}>Reward</Text>
            <Image
              source={require('../../assets/icons/Next.png')}
              style={styles.nextIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.settingContainer, styles.shadow]}
            onPress={() => navigation.navigate('OrderIssues')}>
            <Text style={styles.settingLabel}>Order Issues</Text>
            <Image
              source={require('../../assets/icons/Next.png')}
              style={styles.nextIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.settingContainer, styles.shadow]}
            onPress={() => navigation.navigate('Questions')}>
            <Text style={styles.settingLabel}>Questions</Text>
            <Image
              source={require('../../assets/icons/Next.png')}
              style={styles.nextIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.settingContainer, styles.shadow]}
            onPress={() => navigation.navigate('OrderHistory')}>
            <Text style={styles.settingLabel}>Order History</Text>
            <Image
              source={require('../../assets/icons/Next.png')}
              style={styles.nextIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.settingContainer, styles.shadow]}
            onPress={() => navigation.navigate('InstorePurchase')}>
            <Text style={styles.settingLabel}>In-Store Purchase</Text>
            <Image
              source={require('../../assets/icons/Next.png')}
              style={styles.nextIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.settingContainer, styles.shadow]}
            onPress={() => navigation.navigate('Saved')}>
            <Text style={styles.settingLabel}>Saved</Text>
            <Image
              source={require('../../assets/icons/Next.png')}
              style={styles.nextIcon}
            />
          </TouchableOpacity>
         
          <TouchableOpacity
            style={styles.changePasswordButton}
            onPress={() => navigation.navigate('ChangePassword')}>
            <Text style={styles.changePasswordText}>Change Password</Text>
          </TouchableOpacity>
         
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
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
    // marginTop: 20,
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FFDC00',
    width: 103,
    height: 103,
    borderRadius: 60,
    justifyContent: 'center',
  },
  profileImage: {
    width: 100,
    height: 100,
    // borderColor:'#FFDC00',
    // borderWidth:1,
    resizeMode: 'contain',
    borderRadius: 100,
    alignSelf: 'center',
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    // backgroundColor: 'red',
    borderRadius: 50,
    // padding: 5,
  },
  editIcon: {
    width: 30,
    height: 30,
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
  inputAddressContainer: {
    marginBottom: 15,
    borderColor: '#FFCD00',
    borderWidth: 1,
    borderRadius: 30,
    padding: -10,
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
    paddingVertical: 15,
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

export default Account;
