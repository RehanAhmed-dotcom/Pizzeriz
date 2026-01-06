import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Modal,
  TextInput,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Dropdown} from 'react-native-element-dropdown';
import {useDispatch, useSelector} from 'react-redux'; // Import useSelector to access the Redux state
import {setAddress, setOrderMethod} from '../redux/userSlice';
import Toast from 'react-native-toast-message';
import {widthPercentageToDP} from 'react-native-responsive-screen';
import {AllGetAPI} from '../api/Api';
const Header = ({title, rightComponent, backButton, method, rightcomp2}) => {
  const navigation = useNavigation();
  const [isModalVisible, setModalVisible] = useState(false);
  const [newAddress, setNewAddress] = useState('');
  const address = useSelector(state => state?.user?.user?.address);
  const selectedRestaurant = useSelector(
    state => state.user.selectedRestaurant,
  );
  console.log(
    'selectedRestaurantselectedRestaurant',
    JSON.stringify(selectedRestaurant),
  );
  const apiToken = useSelector(state => state?.user?.user?.api_token);

  const orderMethod = useSelector(state => state?.user?.orderMethod); // Redux state for orderMethod
  const dispatch = useDispatch();
  // console.log(selectedRestaurant);
  // console.log(user)
  const saveAddress = () => {
    dispatch(setAddress(newAddress));
    setModalVisible(false);
  };

  // Initialize dropdown value based on the Redux orderMethod
  const [dropdownValue, setDropdownValue] = useState(orderMethod);
  const [notificationData, setnotificationData] = useState('');
  const _notificationDataApi = () => {
    AllGetAPI({url: 'notifyCount', Token: apiToken})
      .then(res => {
        // console.log('response of all check-user api', res);
        if (res.status === 'success') {
          setnotificationData(res.notifyCount);
          console.log('response of check-user-------------', res);
          // setuserNotFound(true);
        } else {
          console.log('errrrror', res);
        }
      })
      .catch(err => {
        console.log('API error', err);
      });
  };
  useFocusEffect(
    React.useCallback(() => {
      _notificationDataApi();

      // Optional cleanup function if needed
      return () => {
        // Cleanup code here (if applicable)
      };
    }, []), // Add dependencies if needed
  );
  // Handle dropdown change and dispatch to Redux
  const handleDropdownChange = item => {
    if (item.value === 'Edit Location') {
      setModalVisible(true);
    } else if (item.value === 'Change Location') {
      navigation.navigate('AllResturentMap');
    } else {
      setDropdownValue(item.value); // Update local state for the selected value
      dispatch(setOrderMethod(item.value)); // Dispatch to Redux
    }
  };

  return (
    <View style={styles.header}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      {method && (
        <View style={styles.pickerContainer}>
          <Dropdown
            style={styles.dropdown}
            containerStyle={styles.dropdownContainer}
            data={[
              // {label: 'Delivery To', value: 'delivery'},
              {label: 'Pickup', value: 'pickup'},
              {label: 'Change Location', value: 'Change Location'},
              // {label: 'Edit Location', value: 'Edit Location'},
            ]}
            itemTextStyle={{fontSize: 12}}
            labelField="label"
            valueField="value"
            placeholder="Select Method"
            placeholderStyle={{color: '#1A1E25', fontSize: 12}}
            selectedTextStyle={{color: '#1A1E25', fontSize: 12}}
            value={dropdownValue} // Bind the selected value to dropdownValue
            onChange={handleDropdownChange}
          />
          {orderMethod === 'pickup' ? (
            <View>
              {/* <Text style={styles.location}>{selectedRestaurant.name}</Text> */}
              <Text style={styles.location}>
                {selectedRestaurant?.location}
              </Text>
            </View>
          ) : null}
          {/* {address ? (
            <TouchableOpacity onPress={() => setModalVisible(true)}>
              <Text style={styles.location}>{address}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setModalVisible(true)}>
              <Text style={styles.setAddressText}>Set Address</Text>
            </TouchableOpacity>
          )} */}
        </View>
      )}
      {backButton && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/icons/back.png')}
            style={styles.backImage}
          />
        </TouchableOpacity>
      )}
      <View style={styles.titleContainer}>
        <Text style={styles.heading}>{title}</Text>
      </View>
      {rightComponent && (
        <TouchableOpacity
          style={styles.rightComponent}
          onPress={() => {
            navigation.navigate('Notifications');
          }}>
          {notificationData > 0 && (
            <View
              style={{
                padding: 5,
                backgroundColor: 'red',
                borderRadius: 100,
                alignSelf: 'flex-end',
                position: 'absolute',
                zIndex: 1000,
              }}></View>
          )}
          <View></View>
          <Image
            source={require('../assets/icons/Bell.png')}
            style={{height: 45, width: 45}}
          />
        </TouchableOpacity>
      )}
      {rightcomp2 && (
        <TouchableOpacity
          style={[
            styles.rightComponent,
            {
              right: widthPercentageToDP(14),
              padding: 10,
              backgroundColor: '#ffcb3a',
              borderRadius: 100,
            },
          ]}
          onPress={() => {
            navigation.navigate('AllResturentMap');
            // Toast.show({
            //   type: 'success',
            //   text1: 'Coming Soon',
            // });
          }}>
          {/* {notificationData > 0 && ( */}
          {/* <TouchableOpacity
          style={styles.locationContainer}
          onPress={() => {
            navigation.navigate('AllResturentMap');
          }}>
          <Image source={locationIcon} style={styles.locationIcon} />
        </TouchableOpacity> */}
          <Image
            source={require('../assets/icons/Location.png')}
            style={{
              height: 24,
              width: 24,
              resizeMode: 'contain',
              tintColor: 'white',
            }}
          />
        </TouchableOpacity>
      )}
      <Modal visible={isModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Address</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter your address"
              value={newAddress}
              onChangeText={setNewAddress}
            />
            <TouchableOpacity style={styles.saveButton} onPress={saveAddress}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 40,
    paddingBottom: 30,
    position: 'relative',
    backgroundColor: '#FFFFFF', // Ensure the header background is white
  },
  pickerContainer: {
    position: 'absolute',
    left: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 1, // Ensure the picker is on top
    maxWidth: '35%',
    alignItems: 'flex-start',
  },
  dropdownContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    width: '50%', // Adjust width for readability
    maxHeight: 200, // Optional: max height for scrolling if needed
    // paddingHorizontal: 10,
  },
  location: {
    color: '#1E1D1D',
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'left',
    maxWidth: '100%',
  },
  dropdown: {
    height: 30,
    backgroundColor: '#FFFFFF',
    borderColor: 'transparent', // Remove border
    // padding: 10,
    fontSize: 8, // Set font size to 12
    color: '#1A1E25',
  },
  dropdownContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    width: '40%',
  },
  backButton: {
    position: 'absolute',
    left: 20,
    width: widthPercentageToDP(10),
    height: widthPercentageToDP(10),
    padding: 5,
  },
  backImage: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    left: 0,
    right: 0,
  },
  heading: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    // fontWeight:'400',
    color: '#000000',
    maxWidth: '50%',
  },
  rightComponent: {
    position: 'absolute',
    right: 0,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
  },
  saveButton: {
    backgroundColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  setAddressText: {
    color: '#1A1E25',
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
});

export default Header;
