import {
  Image,
  StyleSheet,
  Text,
  View,
  BackHandler,
  Alert,
  StatusBar,
  TouchableWithoutFeedback,
} from 'react-native';
import React, {useCallback} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Home from '../screens/bottomScreens/Home';
import Cater from '../screens/bottomScreens/Cater';
import Pickup from '../screens/bottomScreens/Pickup';
import Cart from '../screens/bottomScreens/Cart';
import Account from '../screens/bottomScreens/Account';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {useFocusEffect} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useSelector} from 'react-redux';
useCallback;
const Tab = createBottomTabNavigator();

const BottomNav = () => {
  const cartItems = useSelector(state => state.cart.items);

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        Alert.alert('Hold on!', 'Are you sure you want to exit?', [
          {
            text: 'Cancel',
            onPress: () => null,
            style: 'cancel',
          },
          {text: 'YES', onPress: () => BackHandler.exitApp()},
        ]);
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => backHandler.remove();
    }, []),
  );
  return (
    // <SafeAreaView style={{flex: 1, backgroundColor: 'white'}}>
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarLabel: '',
        tabBarStyle: {
          width: wp(100),
          height: wp(20),
          backgroundColor: '#ffffff',
          justifyContent: 'center',
          alignItems: 'center',
          borderTopRightRadius: 20,
          // paddingTop:10,
          // paddingLeft:wp(10),
          // borderTopLeftRadius: 20,
        },
        tabBarButton: props => (
          <TouchableWithoutFeedback {...props}>
            <View
              style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
              {props.children}
            </View>
          </TouchableWithoutFeedback>
        ),
        tabBarIcon: ({focused}) => {
          if (route.name === 'Home') {
            return (
              <View style={{marginTop: wp(3.5)}}>
                <StatusBar backgroundColor={'#FFF'} barStyle={'dark-content'} />
                <View>
                  {focused ? (
                    <View style={styles.focusedview}>
                      <Image
                        source={require('../assets/icons/HomeFocus.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.focusedtext}>Home</Text>
                    </View>
                  ) : (
                    <View style={styles.ufocusedview}>
                      <Image
                        source={require('../assets/icons/Home.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.ufocusedtext}>Home</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          }
          if (route.name === 'Cater') {
            return (
              <View style={{marginTop: wp(3.5)}}>
                <View>
                  {focused ? (
                    <View style={styles.focusedview}>
                      <Image
                        source={require('../assets/icons/CaterFocus.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.focusedtext}>Cater</Text>
                    </View>
                  ) : (
                    <View style={styles.ufocusedview}>
                      <Image
                        source={require('../assets/icons/Cater.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.ufocusedtext}>Cater</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          }

          if (route.name === 'Pickup') {
            return (
              <View style={{marginTop: wp(5.5)}}>
                <View>
                  {focused ? (
                    <View style={styles.focusedview}>
                      <Image
                        source={require('../assets/icons/CarFocus.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.focusedtext}>
                        Limon Lane (Pickup)
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.ufocusedview}>
                      <Image
                        source={require('../assets/icons/Car.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.ufocusedtext}>
                        Limon Lane (Pickup)
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          }

          if (route.name === 'Cart') {
            // Calculate the total quantity
            const itemCount = cartItems?.length;

            return (
              <View style={{marginTop: wp(3.5)}}>
                <View>
                  {focused ? (
                    <View style={styles.focusedview}>
                      <Image
                        source={require('../assets/icons/CartFocus.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.focusedtext}>Cart</Text>
                    </View>
                  ) : (
                    <View style={styles.ufocusedview}>
                      <Image
                        source={require('../assets/icons/Cart.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.ufocusedtext}>Cart</Text>
                    </View>
                  )}
                  {/* Badge for cart item count */}
                  {itemCount > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{itemCount}</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          }

          if (route.name === 'Account') {
            return (
              <View style={{marginTop: wp(3.5)}}>
                <View>
                  {focused ? (
                    <View style={styles.focusedview}>
                      <Image
                        source={require('../assets/icons/AccountFocus.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.focusedtext}>Account</Text>
                    </View>
                  ) : (
                    <View style={styles.ufocusedview}>
                      <Image
                        source={require('../assets/icons/Account.png')}
                        style={styles.icon}
                      />
                      <Text style={styles.ufocusedtext}>Account</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          }
        },
        // tabBarPressColor: 'transparent', // Removes ripple effect on press
        // tabBarPressOpacity: 1, // Ensures no dimming effect
      })}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Cater" component={Cater} />
      <Tab.Screen name="Pickup" component={Pickup} />
      <Tab.Screen name="Cart" component={Cart} />
      <Tab.Screen name="Account" component={Account} />
    </Tab.Navigator>
    // </SafeAreaView>
  );
};

export default BottomNav;

const styles = StyleSheet.create({
  focusedview: {
    width: wp(15),
    height: wp(15),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: wp(6),
    height: wp(6),
    resizeMode: 'contain',
  },
  focusedtext: {
    fontSize: 10,
    textAlign: 'center',
    color: '#FBBD10',
    marginTop: wp(1),
    fontFamily: 'Helvetica',
  },
  ufocusedview: {
    width: wp(15),
    height: wp(15),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  ufocusedtext: {
    fontSize: 10,
    textAlign: 'center',
    color: '#9A9BB1',
    marginTop: wp(1),
    fontFamily: 'Helvetica',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 1,
    backgroundColor: 'black',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
