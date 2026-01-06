// import React from 'react';
// import Navigation from './src/navigation/Navigation';
// import { Provider } from 'react-redux';
// import { PersistGate } from 'redux-persist/integration/react';
// import store, { persistor } from './src/redux/store';
// import { GestureHandlerRootView } from 'react-native-gesture-handler';

// const App = () => {
//   return (
//     <Provider store={store}>
//       <PersistGate loading={null} persistor={persistor}>
//         <GestureHandlerRootView>
//           <Navigation />
//         </GestureHandlerRootView>
//       </PersistGate>
//     </Provider>
//   );
// };

// export default App;
import React, {useEffect} from 'react';
import Navigation from './src/navigation/Navigation';
import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import store, {persistor} from './src/redux/store';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import {StripeProvider} from '@stripe/stripe-react-native';
import KeySelector from './src/screens/homeScreens/KeySelector';
import SplashScreen from 'react-native-splash-screen';
import messaging from '@react-native-firebase/messaging';
import PushNotification from 'react-native-push-notification';
import {Alert, Platform, Linking, PermissionsAndroid} from 'react-native';
import Geolocation from 'react-native-geolocation-service';

const StripeWrapper = () => {
  const publishableKey = KeySelector();

  useEffect(() => {
    // Create notification channel immediately
    _createChannel();

    // Hide splash screen and initialize app after 3 seconds
    setTimeout(() => {
      SplashScreen.hide();
      initializeApp();
    }, 3000);
  }, []);

  const initializeApp = async () => {
    try {
      await requestLocationPermission();
      await requestUserPermission();
      await getToken();
      await setupNotifications();
    } catch (error) {
      console.error('Error initializing app:', error);
    }
  };

  const requestLocationPermission = async () => {
    try {
      if (Platform.OS === 'ios') {
        const status = await Geolocation.requestAuthorization('whenInUse');
        if (status !== 'granted') {
          Alert.alert(
            'Location Permission',
            'Please enable location services to use this feature.',
            [
              {text: 'Open Settings', onPress: () => Linking.openSettings()},
              {text: 'Cancel', style: 'cancel'},
            ],
          );
        }
        return status === 'granted';
      }

      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }

      return false;
    } catch (error) {
      console.error('Location permission request error:', error);
      return false;
    }
  };

  const requestUserPermission = async () => {
    try {
      if (Platform.OS === 'ios') {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (!enabled) {
          Alert.alert(
            'Notifications Permission',
            'Please enable notifications to stay updated.',
            [
              {text: 'Open Settings', onPress: () => Linking.openSettings()},
              {text: 'Cancel', style: 'cancel'},
            ],
          );
        }
        return enabled;
      }

      if (Platform.OS === 'android') {
        if (parseInt(Platform.Version, 10) >= 33) {
          const granted = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
          if (!granted) {
            const permission = await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
              {
                title: 'Notification Permission',
                message: 'This app needs notification permission',
                buttonNeutral: 'Ask Me Later',
                buttonNegative: 'Cancel',
                buttonPositive: 'OK',
              },
            );
            return permission === PermissionsAndroid.RESULTS.GRANTED;
          }
          return true;
        }
        return true; // Android < 13 grants by default
      }

      return true;
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  };

  const getToken = async () => {
    try {
      const fcmToken = await messaging().getToken();
      console.log('FCM Token:', fcmToken);
    } catch (error) {
      console.error('Error getting FCM token:', error);
    }
  };

  const setupNotifications = async () => {
    try {
      // Handle foreground notifications
      messaging().onMessage(async remoteMessage => {
        try {
          console.log('Foreground notification:', remoteMessage);
          PushNotification.localNotification({
            channelId: 'fcm_fallback_notification_channel',
            title: remoteMessage.notification?.title || 'Notification',
            message: remoteMessage.notification?.body || 'New message',
            soundName: 'default',
            vibrate: true,
          });
        } catch (error) {
          console.error('Foreground notification error:', error);
        }
      });

      // Handle app opened from notification
      messaging().onNotificationOpenedApp(remoteMessage => {
        try {
          console.log('Notification opened app:', remoteMessage);
        } catch (error) {
          console.error('Notification open error:', error);
        }
      });

      // Handle app opened from killed state
      messaging()
        .getInitialNotification()
        .then(remoteMessage => {
          if (remoteMessage) {
            console.log('Initial notification:', remoteMessage);
          }
        })
        .catch(error => console.error('Initial notification error:', error));
    } catch (error) {
      console.error('Notification setup error:', error);
    }
  };

  const _createChannel = () => {
    PushNotification.createChannel(
      {
        channelId: 'fcm_fallback_notification_channel',
        channelName: 'Default Channel',
        channelDescription: 'A channel for notifications',
        soundName: 'default',
        importance: 4, // High priority
        vibrate: true,
      },
      created => console.log(`Channel created: ${created}`),
    );
  };

  return (
    <StripeProvider publishableKey={publishableKey}>
      <GestureHandlerRootView style={{flex: 1}}>
        <Navigation />
        <Toast />
      </GestureHandlerRootView>
    </StripeProvider>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <StripeWrapper />
      </PersistGate>
    </Provider>
  );
};

export default App;
