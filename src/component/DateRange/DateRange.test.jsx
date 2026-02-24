import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import moment from "moment";
import DateRange from "./DateRange";
import { vi } from "vitest";

describe("DateRange component", () => {
  test("renders start and end inputs; end is disabled when start is not selected", () => {
    const onChange = vi.fn();

    render(<DateRange value={{ start: null, end: null }} onChange={onChange} />);

    const startInput = screen.getByLabelText("Start-Date");
    const endInput = screen.getByLabelText("End-Date");

    expect(startInput).toBeInTheDocument();
    expect(endInput).toBeInTheDocument();

    // end input disabled until start is selected (as per component)
    expect(endInput).toBeDisabled();
  });

  test("selecting a start date calls onChange with a moment start value and keeps existing end", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<DateRange value={{ start: null, end: null }} onChange={onChange} />);

    const startInput = screen.getByLabelText("Start-Date");

    // For <input type="date">, set value as YYYY-MM-DD
    await user.type(startInput, "2018-01-10");

    // onChange should be called
    expect(onChange).toHaveBeenCalled();
    const arg = onChange.mock.calls[0][0];

    // arg.start should be a moment object
    expect(moment.isMoment(arg.start)).toBe(true);
    expect(arg.start.format("YYYY-MM-DD")).toBe("2018-01-10");

    // end stays same (null)
    expect(arg.end).toBeNull();
  });

  test("when start is selected, end input gets min attribute set and becomes enabled", () => {
    const onChange = vi.fn();
    const start = moment("2018-02-01", "YYYY-MM-DD", true);

    render(<DateRange value={{ start, end: null }} onChange={onChange} />);

    const endInput = screen.getByLabelText("End-Date");

    // enabled because start exists
    expect(endInput).not.toBeDisabled();

    // min should equal start date formatted as YYYY-MM-DD
    expect(endInput).toHaveAttribute("min", "2018-02-01");
  });

  test("selecting an end date calls onChange with a moment end value and keeps existing start", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const start = moment("2018-03-01", "YYYY-MM-DD", true);

    render(<DateRange value={{ start, end: null }} onChange={onChange} />);

    const endInput = screen.getByLabelText("End-Date");
    await user.type(endInput, "2018-03-10");

    expect(onChange).toHaveBeenCalled();
    const arg = onChange.mock.calls[0][0];

    // start preserved
    expect(moment.isMoment(arg.start)).toBe(true);
    expect(arg.start.format("YYYY-MM-DD")).toBe("2018-03-01");

    // end set
    expect(moment.isMoment(arg.end)).toBe(true);
    expect(arg.end.format("YYYY-MM-DD")).toBe("2018-03-10");
  });

  test("if end is before start, component clears end by calling onChange({ start, end: null })", async () => {
    const onChange = vi.fn();

    const start = moment("2018-05-10", "YYYY-MM-DD", true);
    const endBefore = moment("2018-05-01", "YYYY-MM-DD", true); // end < start

    render(<DateRange value={{ start, end: endBefore }} onChange={onChange} />);

    // useEffect runs after render, so waitFor is safest
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith({ start, end: null });
    });
  });
});