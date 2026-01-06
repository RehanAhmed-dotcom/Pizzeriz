import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Splash from '../screens/basic/Splash';
import Login from '../screens/auth/Login';
import OrderMethod from '../screens/basic/OrderMethod';
import Signup from '../screens/auth/Signup';
import ForgotPassword from '../screens/auth/ForgotPassword';
import Verification from '../screens/auth/Verification';
import ResetPassword from '../screens/auth/ResetPassword';
import SelectRestaurant from '../screens/basic/SelectRestaurant';
import BottomNav from './BottomNav';
import SelectedItem from '../screens/homeScreens/SelectedItem';
import ItemDetail from '../screens/homeScreens/ItemDetail';
import Notifications from '../screens/basic/Notifications';
import OrderCatering from '../screens/caterScreens/OrderCatering';
import Checkout from '../screens/basic/Checkout';
import Checkout2 from '../screens/basic/Checkout2';
import Payment from '../screens/basic/Payment';
import AddCard from '../screens/basic/AddCard';
import Congrats from '../screens/basic/Congrats';
import AllRestaurants from '../screens/homeScreens/AllRestaurants';
import Rewards from '../screens/accountScreens/Rewards';
import RestaurantMenu from '../screens/pickup/RestaurantMenu';
import ConfirmOrder from '../screens/pickup/ConfirmOrder';
import OrderHistory from '../screens/accountScreens/OrderHistory';
import Saved from '../screens/accountScreens/Saved';
import TrackOrder from '../screens/accountScreens/TrackOrder';
import ContactUs from '../screens/caterScreens/ContactUs';
import DateTime from '../screens/pickup/DateTime';
import Reciept from '../screens/pickup/Reciept';
import OrderIssues from '../screens/accountScreens/OrderIssues';
import Questions from '../screens/accountScreens/Questions';
import {useSelector} from 'react-redux';
import ChangePassword from '../screens/accountScreens/ChangePassword';
import EditProfile from '../screens/accountScreens/EditProfile';
import LikedRestaurantMenu from '../screens/accountScreens/LikedRestaurantMenu';
import OrderDetails from '../screens/accountScreens/OrderDetails';
import AllResturentMap from '../screens/homeScreens/AllResturentMap';
import InstorePurchase from '../screens/accountScreens/InstorePurchase';
const Stack = createNativeStackNavigator();

export default function Navigation() {
  const user = useSelector(state => state?.user?.user);
  // console.log('user on main nav',user);

  // const initialRoute = user? 'BottomNav' : 'Login'
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={user ? 'BottomNav' : 'Login'}>
        {user === null ? (
          <>
            <Stack.Screen
              name="Login"
              component={Login}
              options={{headerShown: false}}
            />
            {/* <Stack.Screen name="OrderMethod" component={OrderMethod} options={{ headerShown: false }}/> */}
            <Stack.Screen
              name="Signup"
              component={Signup}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPassword}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Verification"
              component={Verification}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="ResetPassword"
              component={ResetPassword}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="OrderMethod"
              component={OrderMethod}
              options={{headerShown: false}}
            />
            {/* <Stack.Screen name="SelectRestaurant" component={SelectRestaurant} options={{ headerShown: false }} /> */}
          </>
        ) : (
          <>
            <Stack.Screen
              name="BottomNav"
              component={BottomNav}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="OrderMethod"
              component={OrderMethod}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="SelectRestaurant"
              component={SelectRestaurant}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="SelectedItem"
              component={SelectedItem}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AllRestaurants"
              component={AllRestaurants}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Rewards"
              component={Rewards}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="ItemDetail"
              component={ItemDetail}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="RestaurantMenu"
              component={RestaurantMenu}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="ConfirmOrder"
              component={ConfirmOrder}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Notifications"
              component={Notifications}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="OrderCatering"
              component={OrderCatering}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Checkout"
              component={Checkout}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Checkout2"
              component={Checkout2}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Payment"
              component={Payment}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AddCard"
              component={AddCard}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Congrats"
              component={Congrats}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="OrderHistory"
              component={OrderHistory}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Saved"
              component={Saved}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="TrackOrder"
              component={TrackOrder}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="ContactUs"
              component={ContactUs}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="DateTime"
              component={DateTime}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Reciept"
              component={Reciept}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="OrderIssues"
              component={OrderIssues}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Questions"
              component={Questions}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="ChangePassword"
              component={ChangePassword}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="EditProfile"
              component={EditProfile}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="LikedRestaurantMenu"
              component={LikedRestaurantMenu}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="OrderDetails"
              component={OrderDetails}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AllResturentMap"
              component={AllResturentMap}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Login"
              component={Login}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="InstorePurchase"
              component={InstorePurchase}
              options={{headerShown: false}}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
