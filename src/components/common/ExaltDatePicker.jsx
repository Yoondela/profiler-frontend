import { useMemo } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './ExaltDatePicker.scss';

const toLocalDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;

  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const toDateInputValue = (date) => {
  if (!date) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function ExaltDatePicker({
  value,
  onChange,
  minDate,
  placeholderText = 'Select a date',
  className = '',
  ...props
}) {
  const selectedDate = useMemo(() => toLocalDate(value), [value]);
  const minimumDate = useMemo(() => toLocalDate(minDate), [minDate]);
  const returnsString = typeof value === 'string';

  const handleChange = (date) => {
    onChange(returnsString ? toDateInputValue(date) : date);
  };

  return (
    <DatePicker
      {...props}
      selected={selectedDate}
      onChange={handleChange}
      minDate={minimumDate}
      dateFormat="MMM d, yyyy"
      placeholderText={placeholderText}
      className={className}
      wrapperClassName="exalt-date-picker-wrapper"
      calendarClassName="exalt-date-picker"
      showPopperArrow={false}
    />
  );
}
