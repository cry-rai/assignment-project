import { useDispatch, useSelector } from "react-redux";
import { setSearchQuery } from "../../redux/action";

export default function SearchBox() {
  const dispatch = useDispatch();
  const searchQuery = useSelector((state) => state.searchQuery);

  const handleSearchInputChange = (event) => {
    dispatch(setSearchQuery(event.target.value));
  };

  return (
    <div className="searchBox">
      <input
        className="searchInput"
        type="text"
        placeholder="Search by name"
        aria-label="Search by campaign name"
        value={searchQuery}
        onChange={handleSearchInputChange}
      />
      <button className="searchBtn" type="button" aria-label="Search" disabled>
        🔍
      </button>
    </div>
  );
}











