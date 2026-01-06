// redux/notificationsSlice.js
import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  notifications: true, // default to 'on'
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    toggleNotifications: state => {
      state.notifications = !state.notifications;
    },
  },
});

export const {toggleNotifications} = notificationsSlice.actions;

export default notificationsSlice.reducer;
