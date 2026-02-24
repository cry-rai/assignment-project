import React, { useState } from "react";
import DateRange from "./component/DateRange/DateRange";
import SearchBox from "./component/SearchBox/SearchBox";
import CampaignBoard from "./component/CampaignBoard/CampaignBoard";

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDateRange, setSelectedDateRange] = useState({
    start: null,
    end: null,
  });

  return (
    <div className="dashboard">
      <div className="topbar">
        <DateRange value={selectedDateRange} onChange={setSelectedDateRange} />
        <SearchBox
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
        />
      </div>

      <CampaignBoard
        usersUrl="https://jsonplaceholder.typicode.com/users"
        searchQuery={searchQuery}
        selectedDateRange={selectedDateRange}
      />
    </div>
  );
}