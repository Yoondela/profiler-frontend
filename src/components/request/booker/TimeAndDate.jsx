import CalendarIcon from '../../../assets/icons/other/calendar.svg?react';
import { useServiceBooking } from '../contexts/ServiceBookingContext';
import BookingTimePicker from './BookingTimePicker';
import ExaltDatePicker from '../../common/ExaltDatePicker';

export default function TimeAndDate({ onNext }) {
  const { userDate, userTime, setUserDate, setUserTime } = useServiceBooking();

  const handleTimeChange = (e) => {
    const value = e.target.value;
    setUserTime(value);
  };

  const handleDateChange = (date) => {
    setUserDate(date);
  };

  return (
    <div className="booker-form-container">
      <div className="service-request-container">
        <h2 className="title">Choose a date and time</h2>
        <p className="paragraph">
          Select when you would like your service to take place.
        </p>

        <div className="input-container">
          <CalendarIcon width="20" height="20" className="calendar-icon" />
          <ExaltDatePicker
            value={userDate}
            onChange={handleDateChange}
            className="date-picker"
            placeholderText="Select a date"
            minDate={new Date()}
          />
        </div>

        <BookingTimePicker value={userTime} onChange={handleTimeChange} />

        <button
          className="request-button"
          onClick={onNext}
          disabled={!userDate || !userTime}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
