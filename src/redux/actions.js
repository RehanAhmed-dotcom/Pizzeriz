import {createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';
import {setUser} from './userSlice';
import {Alert} from 'react-native';

export const registerUser = createAsyncThunk(
  'user/registerUser',
  async (
    {email, password, phone_no, address, notificationStatus},
    {rejectWithValue},
  ) => {
    try {
      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/register',
        {
          email,
          password,
          phone_no,
          address,
          notificationStatus,
        },
      );
      console.log('--------', response.data);
      // Assuming response.data contains user data
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data || 'Something went wrong');
    }
  },
);

export const loginUser =
  ({email, password}) =>
  async dispatch => {
    try {
      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/login',
        {email, password},
      );
      console.log('response on login User user', response?.data);

      // Check if the response indicates that the user was not found
      if (response.data.message === 'Account not found') {
        // Return a rejected status with the error message
        return {
          meta: {requestStatus: 'rejected'},
          payload: {message: 'Account not found'},
        };
      }

      const {api_token} = response?.data?.userdata; // Adjust based on actual response structure
      dispatch(setUser({...response?.data?.userdata, api_token}));

      return {meta: {requestStatus: 'fulfilled'}}; // Simulate Redux toolkit fulfilled status
    } catch (error) {
      // Handle other errors
      return {
        meta: {requestStatus: 'rejected'},
        payload: {
          message: error.response?.data?.message || 'Something went wrong',
        },
      };
    }
  };
