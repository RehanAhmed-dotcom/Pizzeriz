import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  FlatList,
} from 'react-native';
import moment from 'moment';

const TimePickerModal = ({
  isVisible,
  onClose,
  onSelectTime,
  isToday,
  selectedDate,
  data,
}) => {
  const [timeOptions, setTimeOptions] = useState([]);

  useEffect(() => {
    const generateTimeOptions = () => {
      const times = [];
      let startTime = isToday
        ? moment().add(20 - (moment().minute() % 20), 'minutes')
        : moment(selectedDate).startOf('day');

      while (startTime.isBefore(moment(selectedDate).endOf('day'))) {
        times.push(startTime.clone().toDate());
        startTime.add(20, 'minutes');
      }

      setTimeOptions(times);
    };

    generateTimeOptions();
  }, [isToday, selectedDate]);

  const handleTimeSelect = time => {
    onSelectTime(time);
    onClose();
  };

  return (
    <Modal visible={isVisible} transparent animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Time</Text>
          <FlatList
            data={data}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({item}) => (
              <TouchableOpacity
                onPress={() => handleTimeSelect(item)}
                style={styles.timeOption}>
                <Text style={styles.timeText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    width: '80%',
    height: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  timeOption: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  timeText: {
    fontSize: 16,
    color: '#333',
  },
  closeButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#FFCD00',
    alignItems: 'center',
    borderRadius: 5,
  },
  closeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default TimePickerModal;
