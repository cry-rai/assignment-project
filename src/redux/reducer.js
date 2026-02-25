import { SET_SEARCH_QUERY } from "./actionTypes";

const initialState = {
  searchQuery: "",
};

export default function rootReducer(state = initialState, action) {
  switch (action.type) {
    case SET_SEARCH_QUERY:
      return {
        ...state,
        searchQuery: action.payload,
      };

    default:
      return state;
  }
}