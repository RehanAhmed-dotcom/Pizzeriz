import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';
import {useSelector} from 'react-redux';
import Header from '../../components/Header';
import axios from 'axios';
import {Linking} from 'react-native';

const {height, width} = Dimensions.get('window');

export default function OrderCatering() {
  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [event, setEvent] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('');
  const [phone, setPhone] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [questionComment, setquestionComment] = useState('');

  const api_token = useSelector(state => state?.user?.user?.api_token); // Get the API token from Redux
  const navigation = useNavigation();

  const handleSubmit = async () => {
    try {
      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/addcatering',
        {
          email: email,
          event: event,
          event_date: eventDate,
          venue: venue,
          phone_number: phone,
          guest_count: guestCount,
          question_comment: questionComment,
        },
        {
          headers: {
            Authorization: `Bearer ${api_token}`, // Send the API token in the header
          },
        },
      );
      console.log('Catering Form Submitted');
      const url = 'https://pizzerialimone.com/'; // Replace with the website URL you want to open
      Linking.openURL(url).catch(err =>
        console.error('Failed to open URL:', err),
      );
    } catch (error) {
      console.error('Failed to order catering:', error);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Header title={''} backButton />
      <Text style={styles.heading}>Catering</Text>
      <TouchableOpacity style={styles.contactButton}>
        <Text style={styles.contactButtonText}>Contact Us</Text>
      </TouchableOpacity>
      <View style={styles.content}>
        <Text style={styles.label}>EMAIL:</Text>
        <TextInput
          placeholder="Enter Email"
          placeholderTextColor="#CCCCCC"
          keyboardType="email"
          style={styles.input}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>EVENT:</Text>
        <TextInput
          placeholder="Event Name"
          placeholderTextColor="#CCCCCC"
          style={styles.input}
          onChangeText={setEvent}
        />

        <Text style={styles.label}>EVENT DATE:</Text>
        <TouchableOpacity style={styles.input} onPress={() => setOpen(true)}>
          <Text style={styles.dateText}>
            {eventDate ? eventDate.toDateString() : 'Select Date'}
          </Text>
        </TouchableOpacity>
        <DatePicker
          modal
          mode="date"
          open={open}
          date={date}
          onConfirm={date => {
            setOpen(false);
            setDate(date);
            setEventDate(date);
          }}
          onCancel={() => {
            setOpen(false);
          }}
        />

        <Text style={styles.label}>VENUE:</Text>
        <TextInput
          placeholder="Enter Venue"
          placeholderTextColor="#CCCCCC"
          style={styles.input}
          onChangeText={setVenue}
        />

        <Text style={styles.label}>PHONE NUMBER:</Text>
        <TextInput
          placeholder="Enter Phone Number"
          placeholderTextColor="#CCCCCC"
          style={styles.input}
          onChangeText={setPhone}
        />

        <Text style={styles.label}>GUEST COUNT:</Text>
        <TextInput
          placeholder="Enter Guest Count"
          placeholderTextColor="#CCCCCC"
          style={styles.input}
          onChangeText={setGuestCount}
        />

        <Text style={styles.label}>QUESTIONS OR COMMENTS:</Text>
        <TextInput
          placeholder="Questions or comments"
          placeholderTextColor="#CCCCCC"
          style={[styles.input, styles.textArea]}
          multiline
          onChangeText={setquestionComment}
        />

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Submit Form</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  content: {
    alignItems: 'center',
    top: 10,
    flexGrow: 1,
    width: '100%',
    paddingHorizontal: '10%',
  },
  heading: {
    fontSize: 32,
    fontFamily: 'Goodlife Brush',
    color: '#000',
    textAlign: 'center',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#000',
    marginVertical: 5,
    textTransform: 'uppercase',
    alignSelf: 'flex-start',
    fontFamily: 'Helvetica-Bold',
  },
  input: {
    width: '100%',
    borderColor: '#FFCD00',
    borderWidth: 1,
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 10,
    fontSize: 12,
    color: '#000',
    textTransform: 'uppercase',
    backgroundColor: '#F4FBFF',
    fontFamily: 'Helvetica',
    justifyContent: 'center',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    fontFamily: 'Helvetica',
  },
  submitButton: {
    width: width * 0.8,
    backgroundColor: '#000',
    paddingVertical: 15,
    borderRadius: 30,
    borderColor: '#FFCD00',
    borderWidth: 1,
    marginVertical: 50,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
  },
  contactButton: {
    width: width * 0.8,
    backgroundColor: '#FFF',
    borderColor: '#FCCE01',
    borderWidth: 1,
    paddingVertical: 15,
    borderRadius: 30,
    marginVertical: 15,
    alignSelf: 'center',
  },
  contactButtonText: {
    color: '#000',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Helvetica-Bold',
  },
  dateText: {
    fontSize: 12,
    color: '#000',
    textAlign: 'left',
    lineHeight: 28,
    fontFamily: 'Helvetica',
  },
});
