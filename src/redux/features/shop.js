import { createSlice } from "@reduxjs/toolkit";
import { getCart } from "../../Api/cart";
import { getWishlist } from "../../Api/wishlist";

// Single source for the navbar badges and the heart state on product cards.
const initialState = { ownerId: null, cartCount: 0, wishlistIds: [] };
const idOf = (item) => String(item?._id || item);

const shopSlice = createSlice({
  name: "shop",
  initialState,
  reducers: {
    setOwner: (state, { payload }) => ({ ...initialState, ownerId: payload }),
    setCartCount: (state, { payload }) => {
      state.cartCount = payload;
    },
    setWishlist: (state, { payload }) => {
      state.wishlistIds = payload.map(idOf);
    },
    markWishlist: (state, { payload: { id, saved } }) => {
      state.wishlistIds = state.wishlistIds.filter((item) => item !== id);
      if (saved) state.wishlistIds.push(id);
    },
  },
});

export const { setOwner, setCartCount, setWishlist, markWishlist } = shopSlice.actions;

export const refreshCart = () => async (dispatch) => {
  const cart = await getCart();
  dispatch(setCartCount(cart?.items?.length || 0));
};

export const loadShop = (userId) => async (dispatch, getState) => {
  if (getState().shop.ownerId === userId) return;
  dispatch(setOwner(userId));
  if (!userId) return;
  dispatch(refreshCart());
  dispatch(setWishlist(await getWishlist()));
};

export default shopSlice.reducer;
