
export default function SearchBox({ searchQuery, onSearchQueryChange }) {
  const handleSearchInputChange = (event) => {
    onSearchQueryChange(event.target.value);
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
      <button className="searchBtn" type="button" aria-label="Search">
        🔍
      </button>
    </div>
  );
}