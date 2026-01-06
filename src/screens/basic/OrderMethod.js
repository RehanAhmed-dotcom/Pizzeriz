import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {setOrderMethod, setUser} from '../../redux/userSlice';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

const {width} = Dimensions.get('window');

export default function OrderMethod() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const user = useSelector(state => state?.user?.user);
  console.log('user on order method: ', user);
  // dispatch(setUser(user))
  const handlePick = () => {
    dispatch(setOrderMethod('pickup'));
    navigation.navigate('SelectRestaurant');
  };

  const handleDeliver = () => {
    dispatch(setOrderMethod('delivery'));
    navigation.navigate('SelectRestaurant');
  };
  const Wrapper = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
  const {top} = useSafeAreaInsets();
  return (
    <View style={{flex: 1, marginTop: top}}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{alignItems: 'center', paddingBottom: 20}}>
        <Text style={styles.welcomeText}>Welcome To</Text>
        <Image
          source={require('../../assets/img/LetterLogo.png')}
          style={styles.logo}
        />
        <Text style={styles.subtitle}>Food for Everyone</Text>
        <Image
          source={require('../../assets/img/PizzaNew.jpeg')}
          style={styles.bigPicture}
        />

        <TouchableOpacity style={styles.pickButton} onPress={handlePick}>
          <Text style={styles.buttonText}>Pick up from Restaurant</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deliveryButton}
          onPress={() => {
            // handleDeliver
            Toast.show({
              type: 'success',
              text1: 'Comming Soon',
              text2: 'this feature will be available soon!',
            });
          }}>
          <Text style={styles.buttonText}>Deliver to Me</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deliveryButton}
          onPress={() => navigation.navigate('BottomNav', {screen: 'Cater'})}>
          <Text style={styles.buttonText}>Order Catering</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FFF',
    padding: 20,
  },
  welcomeText: {
    fontSize: 20,
    color: '#000',
    fontFamily: 'Helvetica-Bold',
  },
  logo: {
    width: '100%',
    height: 61,
    marginVertical: 10,
    resizeMode: 'contain',
  },
  subtitle: {
    fontSize: 20,
    color: '#231F20',
    marginBottom: 20,
    fontFamily: 'Helvetica',
  },
  bigPicture: {
    width: '90%',
    height: '40%',
    aspectRatio: 378 / 377,
    marginBottom: 20,
    resizeMode: 'contain',
  },
  pickButton: {
    backgroundColor: '#000',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 2,
    width: '80%',
    alignItems: 'center',
    marginBottom: 20,
  },
  deliveryButton: {
    backgroundColor: '#000',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 2,
    width: '80%',
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
  },
  cateringButton: {
    marginTop: 20,
    borderBottomColor: '#000',
    borderBottomWidth: 1,
  },
  cateringText: {
    fontSize: 16,
    color: '#000',
    fontFamily: 'Helvetica-Bold',
  },
});
