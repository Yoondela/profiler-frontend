import { FaChevronDown } from 'react-icons/fa';
import TimeIcon from '../../../assets/icons/other/clock.svg?react';

const START_TIME_IN_MINUTES = 5 * 60;
const END_TIME_IN_MINUTES = 21 * 60;
const SLOT_INTERVAL_IN_MINUTES = 30;

const formatTimeSlot = (minutesSinceMidnight) => {
  const hour24 = Math.floor(minutesSinceMidnight / 60);
  const minutes = String(minutesSinceMidnight % 60).padStart(2, '0');
  const hour12 = hour24 % 12 || 12;
  const period = hour24 < 12 ? 'AM' : 'PM';

  return `${hour12}:${minutes} ${period}`;
};

const timeSlots = Array.from(
  {
    length:
      (END_TIME_IN_MINUTES - START_TIME_IN_MINUTES) / SLOT_INTERVAL_IN_MINUTES +
      1,
  },
  (_, index) =>
    formatTimeSlot(START_TIME_IN_MINUTES + index * SLOT_INTERVAL_IN_MINUTES)
);

export default function BookingTimePicker({ id, value, onChange }) {
  return (
    <div className="dropdown-container">
      <TimeIcon width="20" height="20" className="time-icon" />
      <select
        id={id}
        aria-label="Select a time"
        className="time-picker"
        onChange={onChange}
        value={value}
      >
        <option value="" disabled>
          Select a time
        </option>
        {timeSlots.map((slot) => (
          <option key={slot} value={slot}>
            {slot}
          </option>
        ))}
      </select>
      <FaChevronDown className="dropdown-icon" />
    </div>
  );
}
