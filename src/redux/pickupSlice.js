import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  items: [],
};

// Helper function to calculate the total price, including add-ons
const calculateTotalPrice = (basePrice, addOns = []) => {
  const addonArray = Array.isArray(addOns) ? addOns : [];
  const addOnTotal = addonArray.reduce(
    (sum, addOn) => sum + Number(addOn.price) * Number(addOn.quantity || 1),
    0,
  );
  return Number(basePrice) + addOnTotal;
};

const pickupSlice = createSlice({
  name: 'pickup',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const item = action.payload;
      const {price} = item;
      const add_ons = item.add_ons || [];

      const totalPrice = calculateTotalPrice(price, add_ons);

      const existingItem = state.items.find(i => i.id === item.id);
      if (existingItem) {
        existingItem.quantity += item.quantity;
        existingItem.totalPrice =
          calculateTotalPrice(price, existingItem.add_ons) *
          existingItem.quantity;
      } else {
        state.items.push({
          ...item,
          add_ons,
          totalPrice: totalPrice * item.quantity,
          quantity: item.quantity,
        });
      }
    },
    // Other reducers remain unchanged unless you want to adjust them similarly
    removeItem: (state, action) => {
      const itemId = action.payload;
      state.items = state.items.filter(item => item.id !== itemId);
    },
    clearCart: state => {
      state.items = [];
    },
    updateItemQuantity: (state, action) => {
      const {id, change} = action.payload;
      const existingItem = state.items.find(item => item.id === id);
      if (existingItem) {
        existingItem.quantity += change;
        if (existingItem.quantity < 1) {
          existingItem.quantity = 1;
        } else {
          const basePrice = existingItem.price;
          const add_ons = existingItem.add_ons || [];
          existingItem.totalPrice =
            calculateTotalPrice(basePrice, add_ons) * existingItem.quantity;
        }
      }
    },
    updateItemAddons: (state, action) => {
      const {id, add_ons} = action.payload;
      const existingItem = state.items.find(item => item.id === id);
      if (existingItem) {
        existingItem.add_ons = add_ons;
        existingItem.totalPrice =
          calculateTotalPrice(existingItem.price, add_ons) *
          existingItem.quantity;
      }
    },
  },
});

export const {
  addItem,
  removeItem,
  clearCart,
  updateItemQuantity,
  updateItemAddons,
} = pickupSlice.actions;

export default pickupSlice.reducer;
