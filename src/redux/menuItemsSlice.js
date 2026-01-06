import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunk to fetch menu items
export const fetchMenuItems = createAsyncThunk(
  'menuItems/fetchMenuItems',
  async api_token => {
    const response = await axios.get('https://pizzerialimoneapp.com/api/home', {
      headers: {
        Authorization: `Bearer ${api_token}`,
      },
    });
    return response.data.menus;
  },
);

export const fetchCategoryItems = createAsyncThunk(
  'menuItems/fetchCategoryItems',
  async ({cat_name, cat_id, selectedRestaurantId, api_token}) => {
    try {
      const response = await axios.post(
        'https://pizzerialimoneapp.com/api/menuname',
        {cat_id, cat_name, selectedRestaurantId}, // Data payload sent in the request body
        {
          headers: {
            Authorization: `Bearer ${api_token}`,
            'Content-Type': 'application/json',
          },
        },
      );
      return {items: response.data.items, cat_name};
    } catch (error) {
      console.error(
        'fetchCategoryItems API Error:',
        error.response ? error.response.data : error.message,
      );
      throw error;
    }
  },
);

const menuItemsSlice = createSlice({
  name: 'menuItems',
  initialState: {
    items: [],
    catItems: [], // State to store category items
    currentCategory: null, // State to track the currently loaded category name
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchMenuItems.pending, state => {
        state.loading = true;
      })
      .addCase(fetchMenuItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMenuItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchCategoryItems.pending, state => {
        state.loading = true;
      })
      .addCase(fetchCategoryItems.fulfilled, (state, action) => {
        state.loading = false;
        state.catItems = action.payload.items;
        state.currentCategory = action.payload.cat_name; // Update the current category name
      })
      .addCase(fetchCategoryItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default menuItemsSlice.reducer;
