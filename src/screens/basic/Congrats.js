import {View, Text, StyleSheet, Image, TouchableOpacity} from 'react-native';
import React from 'react';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
export default function Congrats() {
  const navigation = useNavigation();
  const {top} = useSafeAreaInsets();

  return (
    <View style={[styles.container, {marginTop: top}]}>
      <View style={styles.content}>
        <Text style={styles.heading}>Your Delicious Order Is On Its Way</Text>
        <Image
          source={require('../../assets/icons/wish.png')}
          style={styles.logo}
        />
        <Text style={styles.text}>We'll See You Soon Thank You</Text>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.trackButton}
          onPress={() => {
            // Toast.show({
            //   type: 'success',
            //   text1: 'Coming Soon',
            // });
            navigation.navigate('BottomNav');
          }}>
          <Text style={{color: '#fff', fontSize: 18}}>Ok</Text>
        </TouchableOpacity>
        {/* <TouchableOpacity
          style={styles.feedBackButton}
          onPress={() =>
            Toast.show({
              type: 'success',
              text1: 'Coming Soon',
            })
          }>
          <Text style={{color: '#000', fontSize: 18}}>Feedback Us</Text>
        </TouchableOpacity> */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    // justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  heading: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
    maxWidth: '70%',
    textAlign: 'center',
    marginBottom: 20,
  },
  logo: {
    width: wp(80),
    height: wp(80),
    resizeMode: 'contain',
    alignSelf: 'center',
    marginTop: wp(10),
  },
  text: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#000',
    textAlign: 'center',
    marginTop: wp(20),
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  trackButton: {
    paddingVertical: 15,
    borderRadius: 30,
    borderColor: '#FFCD00',
    backgroundColor: '#000',
    borderWidth: 1,
    width: '80%',
    alignItems: 'center',
    marginBottom: 20,
  },
  feedBackButton: {
    paddingVertical: 15,
    borderRadius: 30,
    borderColor: '#FFCD00',
    backgroundColor: 'transparent',
    borderWidth: 1,
    width: '80%',
    alignItems: 'center',
  },
});
