import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import Header from '../../components/Header';
import Tick from '../../assets/img/Tick.png';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AllGetAPI} from '../../api/Api';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import moment from 'moment';

export default function Notifications() {
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();
  const apiToken = useSelector(state => state?.user?.user?.api_token); // Adjust the path based on your Redux structure
  console.log('apiTokenapiToken', apiToken);
  const [notificationData, setnotificationData] = useState([]);
  console.log('notificationData', JSON.stringify(notificationData));
  const [isLoading, setisLoading] = useState(false);
  const _notificationDataApi = () => {
    setisLoading(true);
    AllGetAPI({url: 'viewAllNotification', Token: apiToken})
      .then(res => {
        // console.log('response of all check-user api', res);
        if (res.status === 'success') {
          setisLoading(false);

          setnotificationData(res.data);
          // console.log('response of check-user-------------', res);
          // setuserNotFound(true);
        } else {
          setisLoading(false);
          console.log('errrrror', res);
        }
      })
      .catch(err => {
        setisLoading(false);
        console.log('API error', err);
      });
  };
  useEffect(() => {
    _notificationDataApi();
  }, []);

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <Header title={'Notifications'} backButton />

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#FFCD00" />
          <Text style={styles.loaderText}>Loading notifications...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}>
          {notificationData
            ?.slice() // Create a shallow copy of the array
            .reverse() // Reverse the copied array
            .map(notification => (
              <TouchableOpacity
                key={notification.id}
                style={styles.notification}
                onPress={() => {
                  if (notification.type === 'order_paid') {
                  } else {
                    navigation.navigate('OrderDetails', {
                      id: notification?.order?.order_id,
                    });
                  }
                }}>
                <Image source={Tick} style={styles.tickImage} />
                <View style={styles.textContainer}>
                  <Text style={styles.title}>{notification.title}</Text>
                  <Text style={styles.description}>{notification.message}</Text>
                  <Text style={styles.description}>
                    {moment(notification?.order?.created_at).format(
                      'YYYY:MM:DD',
                    )}{' '}
                    at{' '}
                    {moment(notification?.order?.created_at).format('hh:mm A')}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    alignItems: 'center',
  },
  scrollView: {
    width: '90%',
    paddingVertical: 10,
  },
  notification: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderColor: '#FFCD00',
    borderLeftWidth: 7,
    marginVertical: 5,
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 10,
    fontSize: 14,
    fontFamily: 'Helvetica',
    color: '#000',
  },
  tickImage: {
    width: 30,
    height: 30,
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
  },
  description: {
    fontSize: 10,
    color: '#cccccc',
    fontFamily: 'Helvetica',
  },
});
