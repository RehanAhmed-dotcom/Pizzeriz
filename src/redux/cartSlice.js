import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  items: [],
};

// Helper function to calculate total price including add-ons
const calculateTotalPrice = (basePrice, addOns) => {
  const addOnTotal = addOns.reduce(
    (sum, addOn) => sum + Number(addOn.price) * Number(addOn.quantity || 1),
    0,
  );
  return Number(basePrice) + addOnTotal;
};

// Helper function to check if two arrays of addon objects are equal
const areAddOnsEqual = (addOns1, addOns2) => {
  if (addOns1.length !== addOns2.length) return false;

  // Sort both arrays by id to ensure consistent comparison
  const sorted1 = [...addOns1].sort((a, b) => a.id - b.id);
  const sorted2 = [...addOns2].sort((a, b) => a.id - b.id);

  // Compare each addon object by id
  return sorted1.every((addon, index) => addon.id === sorted2[index].id);
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const {
        productId,
        name,
        price,
        image,
        addOns,
        quantity,
        special_instructions,
        isFromReward,
      } = action.payload;

      // Calculate total price for the item including add-ons
      const itemTotalPrice = calculateTotalPrice(price, addOns);

      // Find if the exact same product with same add-ons exists
      const existingProductIndex = state.items.findIndex(
        item =>
          item.productId === productId &&
          areAddOnsEqual(item.addOns, addOns) &&
          item.special_instructions === special_instructions,
      );

      if (existingProductIndex !== -1) {
        // If exact same product exists, update quantity and price
        state.items[existingProductIndex].quantity += quantity;
        state.items[existingProductIndex].totalPrice +=
          itemTotalPrice * quantity;
      } else {
        // If product doesn't exist or has different add-ons, add as new item
        state.items.push({
          productId,
          name,
          price: Number(price),
          image,
          addOns, // Store the complete addOns array with all properties
          quantity,
          special_instructions,
          totalPrice: itemTotalPrice * quantity,
          isFromReward,
        });
      }
    },
    removeFromCart: (state, action) => {
      const {index} = action.payload;
      state.items.splice(index, 1);
    },
    updateQuantity: (state, action) => {
      const {index, quantity} = action.payload;
      if (state.items[index]) {
        const item = state.items[index];
        item.quantity = quantity;
        const basePrice = item.price;
        const addOnsTotal = item.addOns.reduce(
          (sum, addOn) =>
            sum + Number(addOn.price) * Number(addOn.quantity || 1),
          0,
        );
        item.totalPrice = (basePrice + addOnsTotal) * quantity;
      }
    },
    clearCart: state => {
      state.items = [];
    },
  },
});

export const {addToCart, removeFromCart, updateQuantity, clearCart} =
  cartSlice.actions;

export default cartSlice.reducer;
