export default function SavedAddressSelect({
  addresses = [],
  value,
  onChange,
}) {
  if (!addresses.length) return null;

  return (
    <select
      value={value || ''}
      onChange={(event) => onChange(event.target.value || null)}
      className="location-input mb-2"
      aria-label="Choose a saved address"
    >
      <option value="">Use a new address</option>
      {addresses.map((address) => (
        <option key={address._id} value={address._id}>
          {address.label}: {address.formatted}
        </option>
      ))}
    </select>
  );
}
