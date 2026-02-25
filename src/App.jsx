import React, { useState } from "react";
import DateRange from "./component/DateRange/DateRange";
import SearchBox from "./component/SearchBox/SearchBox";
import CampaignBoard from "./component/CampaignBoard/CampaignBoard";
import "./App.css";

export default function App() {
  const [selectedDateRange, setSelectedDateRange] = useState({
    start: null,
    end: null,
  });

  return (
    <div className="dashboard">
      <div className="topbar">
        <DateRange value={selectedDateRange} onChange={setSelectedDateRange} />
        <SearchBox />
      </div>


      <CampaignBoard
        usersUrl="https://jsonplaceholder.typicode.com/users"
        selectedDateRange={selectedDateRange}
      />

    </div>
  );
}