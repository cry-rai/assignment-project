import { createStore } from "redux";
import rootReducer from "./reducer";

// Redux DevTools support (safe fallback)
const devTools =
  typeof window !== "undefined" &&
  window.__REDUX_DEVTOOLS_EXTENSION__ &&
  window.__REDUX_DEVTOOLS_EXTENSION__();

const store = createStore(rootReducer, devTools);

export default store;