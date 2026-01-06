import {createSlice} from '@reduxjs/toolkit';
import {useDispatch, useSelector} from 'react-redux';
import {clearCart} from './cartSlice';

const initialState = {
  isAuthenticated: false,
  user: null,
  loading: false,
  error: null,
  orderMethod: '',
  selectedRestaurant: null,
  selectedRestaurantId: null,
  selectedPickupRestaurantId: null,
  address: '',
  SPK: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload;
      state.loading = false;
      state.error = null;
    },
    setCredentials: (state, action) => {
      const {email, password, toggleCheckBox} = action.payload;
      state.email = email;
      state.password = password;
      state.toggleCheckBox = toggleCheckBox;
    },

    logoutUser: state => {
      state.isAuthenticated = false;
      state.user = null;
      state.loading = false;
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setOrderMethod: (state, action) => {
      state.orderMethod = action.payload;
    },
    setSelectedRestaurant: (state, action) => {
      state.selectedRestaurant = action.payload;
    },
    setSelectedRestaurant1: (state, action) => {
      state.selectedRestaurant = action.payload;
    },
    setAddress: (state, action) => {
      state.user.address = action.payload;
    },
    setSelectedRestaurantId: (state, action) => {
      state.selectedRestaurantId = action.payload; // Set selected restaurant ID
      // console.log('in state',useSelector(state=> state.user.selectedRestaurantId))
    },
    setSelectedRestaurantId1: (state, action) => {
      state.selectedRestaurantId = action.payload; // Set selected restaurant ID
      // console.log('in state',useSelector(state=> state.user.selectedRestaurantId))
    },
  },
  extraReducers: builder => {
    builder
      .addCase('loginUser/pending', state => {
        state.loading = true;
        state.error = null;
      })
      .addCase('loginUser/fulfilled', (state, action) => {
        state.isAuthenticated = true;
        state.user = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase('loginUser/rejected', (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Login failed';
      });
  },
});

export const {
  setUser,
  logoutUser,
  setLoading,
  setCredentials,
  setError,
  setOrderMethod,
  setSelectedRestaurant,
  setSelectedRestaurant1,
  setAddress,
  setSelectedRestaurantId,
  setSelectedRestaurantId1,
} = userSlice.actions;
export default userSlice.reducer;
