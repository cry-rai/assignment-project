import React,{ useEffect } from "react";
import moment from "moment";

export default function DateRange({ value, onChange }) {
  const rangeStartDate = value?.start ?? null; // moment|null
  const rangeEndDate = value?.end ?? null; // moment|null

  // Safety net: if end becomes earlier than start, clear end.
  useEffect(() => {
    const isRangeInvalid =
      rangeStartDate &&
      rangeEndDate &&
      rangeEndDate.isBefore(rangeStartDate, "day");

    if (isRangeInvalid) {
      onChange({ start: rangeStartDate, end: null });
    }
  }, [rangeStartDate, rangeEndDate, onChange]);

  const formatMomentForDateInput = (momentDate) =>
    momentDate ? momentDate.format("YYYY-MM-DD") : "";

  const parseDateInputToMoment = (dateInputValue) => {
    if (!dateInputValue) return null;

    const parsedMoment = moment(dateInputValue, "YYYY-MM-DD", true);
    return parsedMoment.isValid() ? parsedMoment : null;
  };

  const handleStartDateChange = (event) => {
    const newStartDate = parseDateInputToMoment(event.target.value);
    onChange({ start: newStartDate, end: rangeEndDate });
  };

  const handleEndDateChange = (event) => {
    const newEndDate = parseDateInputToMoment(event.target.value);
    onChange({ start: rangeStartDate, end: newEndDate });
  };

  return (
    <div className="dateRange">
      <input
        className="dateInput"
        type="date"
        aria-label="Start-Date"
        value={formatMomentForDateInput(rangeStartDate)}
        onChange={handleStartDateChange}
        placeholder="Start date"
      />

      <input
        className="dateInput"
        type="date"
        aria-label="End-Date"
        value={formatMomentForDateInput(rangeEndDate)}
        min={rangeStartDate ? rangeStartDate.format("YYYY-MM-DD") : undefined} // prevents end < start
        disabled={!rangeStartDate} // optional UX
        onChange={handleEndDateChange}
        placeholder="End date"
      />
    </div>
  );
}