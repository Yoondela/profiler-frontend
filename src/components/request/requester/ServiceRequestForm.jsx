import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { useServiceRequest } from '../contexts/ServiceRequestContext';
import LocationIcon from '../../../assets/icons/other/location.svg?react';
import ServiceField from '../formField/ServiceField';
import { useCity } from '@/components/city/context/cityContext';
import { getLatLngBounds } from '@/utils/getCityBounds';
import { RequestDrawer } from '../confirm/confirm';
import { Autocomplete } from '@react-google-maps/api';
import SavedAddressSelect from '../SavedAddressSelect';
import { useUserContext } from '@/api/context/userContext';

export default function ServiceRequestForm() {
  // ---------------------------
  // CONTEXT (SOURCE OF TRUTH)
  // ---------------------------
  const { userService, setUserService, userLocation, setUserLocation } =
    useServiceRequest();

  const { city } = useCity();
  const { userAccountCtx } = useUserContext();
  const savedAddresses = userAccountCtx?.profile?.savedAddresses || [];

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
  // LOCAL UI STATE ONLY
  // ---------------------------
  const [showConfirmDrawer, setShowConfirmDrawer] = useState(false);

  const autocompleteRef = useRef(null);
  const inputElementRef = useRef(null);

  // ---------------------------
  // HANDLERS
  // ---------------------------
  const handleServiceChange = (e) => {
    setUserService(e.target.value);
  };

  const handleLocationChange = () => {
    const place = autocompleteRef.current?.getPlace();
    if (!place) return;
    setUserLocation({
      address: place.formatted_address,
      placeId: place.place_id,
      addressComponents: place.address_components,
    });
  };

  const handleSavedAddressChange = (addressId) => {
    const savedAddress = savedAddresses.find(({ _id }) => _id === addressId);
    if (!savedAddress) {
      setUserLocation(null);
      return;
    }

    setUserLocation({
      address: savedAddress.formatted,
      placeId: savedAddress.placeId,
      addressComponents: savedAddress.addressComponents,
      savedAddressId: savedAddress._id,
      lng: savedAddress.location?.coordinates?.[0],
      lat: savedAddress.location?.coordinates?.[1],
    });
  };

  const handleContinue = () => {
    if (!userService) return;
    if (!userLocation?.address) {
      setUserLocation(MOCK_ADDRESS);
      // ensure state is applied before opening drawer
      setTimeout(() => setShowConfirmDrawer(true), 0);
      return;
    }

    setShowConfirmDrawer(true);
  };

  // ---------------------------
  // RENDER
  // ---------------------------
  return (
    <div className="service-request-wrapper">
      <div className="service-request-container">
        <h2 className="title">Tell us what you need</h2>
        <p className="paragraph">
          Choose a service and confirm your location to begin your request.
        </p>

        {/* SERVICE SELECT */}

        <ServiceField mode={'request'} />

        {/* LOCATION INPUT */}
        <div className="input-container">
          <LocationIcon width="20" height="20" className="location-icon" />
          <SavedAddressSelect
            addresses={savedAddresses}
            value={userLocation?.savedAddressId}
            onChange={handleSavedAddressChange}
          />
          {typeof window !== 'undefined' && window.google ? (
            <div className="local">
              <Autocomplete
                onLoad={(ref) => (autocompleteRef.current = ref)}
                onPlaceChanged={handleLocationChange}
                options={{
                  types: ['address'],
                  componentRestrictions: { country: 'za' },
                  bounds: getLatLngBounds(city),
                  strictBounds: false,
                }}
              >
                <input
                  type="text"
                  placeholder="Location"
                  className="location-input pr-5"
                  value={userLocation?.address || ''}
                  onChange={(e) => setUserLocation({ address: e.target.value })}
                  ref={inputElementRef}
                />
              </Autocomplete>
            </div>
          ) : (
            <Input disabled placeholder="Loading address…" />
          )}

          {userLocation?.address && (
            <motion.button
              type="button"
              onClick={() => setUserLocation({ address: '' })}
              initial={{ opacity: 0, scale: 0.8, filter: 'blur(2px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.8, filter: 'blur(2px)' }}
              transition={{ duration: 0.2 }}
              className="clear-location"
            >
              <X size={18} />
            </motion.button>
          )}
        </div>

        {/* BUTTONS */}
        <div className="req-bottom">
          <button
            className="request-button"
            onClick={handleContinue}
            disabled={!userService}
          >
            Continue
          </button>
        </div>
      </div>

      <div className="image-container">
        <img
          className="service-image"
          src="public/map2.png"
          alt={`Map of ${userLocation?.address || city?.name || 'South Africa'}`}
          loading="lazy"
        />
      </div>

      <RequestDrawer
        mode={'request'}
        open={showConfirmDrawer}
        onOpenChange={setShowConfirmDrawer}
      />
    </div>
  );
}
