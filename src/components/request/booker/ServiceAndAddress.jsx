import { useState } from 'react';
import ServiceField from '../formField/ServiceField';
import LocationIcon from '../../../assets/icons/other/location.svg?react';
import { useServiceBooking } from '../contexts/ServiceBookingContext';
import { RequestDrawer } from '../confirm/confirm';
import AddressSearchInput from '../AddressSearchInput';

export default function ServiceAndAddress({ onBack }) {
  const {
    userService,
    setUserService,
    isServiceSelected,
    userLocation,
    setUserLocation,
  } = useServiceBooking();

  const [showDrawer, setShowDrawer] = useState(false);

  const MOCK_ADDRESS = {
    address:
      '5 Bridlepath Road, Nahoon Valley Park, East London, 5241, South Africa',
    placeId: 'mock-bridlepath-place-id',
    lng: 27.9077,
    lat: -32.9563,
    geometry: {
      location: {
        lat: -32.9563,
        lng: 27.9077,
      },
    },
    addressComponents: [
      {
        long_name: '5',
        short_name: '5',
        types: ['street_number'],
      },
      {
        long_name: 'Bridlepath Road',
        short_name: 'Bridlepath Rd',
        types: ['route'],
      },
      {
        long_name: 'Nahoon Valley Park',
        short_name: 'Nahoon Valley Park',
        types: ['sublocality'],
      },
      {
        long_name: 'East London',
        short_name: 'East London',
        types: ['locality'],
      },
      {
        long_name: 'Eastern Cape',
        short_name: 'EC',
        types: ['administrative_area_level_1'],
      },
      {
        long_name: '5241',
        short_name: '5241',
        types: ['postal_code'],
      },
      {
        long_name: 'South Africa',
        short_name: 'ZA',
        types: ['country'],
      },
    ],
  };

  // ---------------------------
  // LOCATION HANDLER
  // ---------------------------

  const handleSavedAddressSelect = (savedAddress) => {
    // Convert GeoJSON [longitude, latitude] into the existing frontend fields
    // while preserving the saved address ID for the booking payload.
    setUserLocation({
      address: savedAddress.formatted,
      placeId: savedAddress.placeId,
      addressComponents: savedAddress.addressComponents,
      savedAddressId: savedAddress._id,
      lng: savedAddress.location?.coordinates?.[0],
      lat: savedAddress.location?.coordinates?.[1],
    });
  };

  // ---------------------------
  // FLOW CONTROL
  // ---------------------------

  const handleNext = () => {
    if (!userService || !isServiceSelected) return;
    if (!userLocation?.address) {
      setUserLocation(MOCK_ADDRESS);
      // ensure state is applied before opening drawer
      setTimeout(() => setShowDrawer(true), 0);
      return;
    }

    setShowDrawer(true);
  };

  // ---------------------------
  // VALIDATION
  // ---------------------------

  const isNextDisabled = !userService || !isServiceSelected;

  return (
    <div className="booker-form-container">
      <div className="service-request-container">
        <h2 className="title">Service and location</h2>
        <p className="paragraph">Choose the service and where you need it.</p>

        <ServiceField mode="booking" />

        <div className="input-container">
          <LocationIcon width="20" height="20" className="location-icon" />
          <AddressSearchInput
            value={userLocation?.address || ''}
            onChange={(address) => setUserLocation({ address })}
            onSelect={handleSavedAddressSelect}
          />
        </div>

        {/* BUTTONS */}

        <div className="slider-btns">
          <div className="left-btn">
            <button
              className="request-button"
              onClick={handleNext}
              disabled={isNextDisabled}
            >
              Continue
            </button>
          </div>

          <div className="right-btn">
            <button className="back-button small-btn" onClick={onBack}>
              Back
            </button>
          </div>
        </div>
      </div>

      {showDrawer && (
        <RequestDrawer
          mode="booking"
          open={showDrawer}
          onOpenChange={setShowDrawer}
        />
      )}
    </div>
  );
}
