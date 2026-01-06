import {configureStore} from '@reduxjs/toolkit';
import {combineReducers} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {persistReducer} from 'redux-persist';
import userSlice from './userSlice';
import menuItemsSlice from './menuItemsSlice';
import cartSlice from './cartSlice';
import pickupSlice from './pickupSlice';
import notificationsSlice from './notificationsSlice';
import persistStore from 'redux-persist/es/persistStore';

let persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['user', 'menuItems', 'cart', 'pickup', 'notifications'],
};

let rootReducer = combineReducers({
  user: userSlice,
  menuItems: menuItemsSlice,
  cart: cartSlice,
  pickup: pickupSlice,
  notifications: notificationsSlice,
});

let persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({reducer: persistedReducer});

export const persistor = persistStore(store);
export default store;
