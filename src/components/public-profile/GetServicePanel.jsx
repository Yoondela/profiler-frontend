import { useEffect, useRef, useState } from 'react';
import { CalendarDays, MapPin, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import BriefcaseIcon from '@/assets/icons/other/briefcase.svg?react';
import { useServiceBooking } from '@/components/request/contexts/ServiceBookingContext';
import { RequestDrawer } from '@/components/request/confirm/confirm';
import AddressSearchInput from '@/components/request/AddressSearchInput';
import BookingTimePicker from '@/components/request/booker/BookingTimePicker';
import { usePublicPageStore } from './publicPageStore';
import ExaltDatePicker from '@/components/common/ExaltDatePicker';

const normalizeServiceName = (serviceName) =>
  serviceName.trim().replace(/\s+/g, ' ').toLowerCase();

export default function GetServicePanel({
  providerId,
  providerName,
  offeredServices = [],
  onCancel,
}) {
  const {
    setBookingType,
    setOwner,
    setUserService,
    setUserDate,
    setUserTime,
    setUserLocation,
    setIsServiceSelected,
    setSubjectSize,
    setServiceTasks,
    setNote,
  } = useServiceBooking();
  const selectedMember = usePublicPageStore((state) => state.selectedMember);
  const [serviceType, setServiceType] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [address, setAddress] = useState('');
  const [showConfirmDrawer, setShowConfirmDrawer] = useState(false);
  const [selectedSavedAddress, setSelectedSavedAddress] = useState(null);
  const [serviceSuggestionsOpen, setServiceSuggestionsOpen] = useState(false);
  const [activeServiceIndex, setActiveServiceIndex] = useState(-1);
  const serviceInputContainerRef = useRef(null);
  const serviceInputRef = useRef(null);

  const offeredServiceNames = offeredServices
    .map((service) => (typeof service === 'string' ? service : service?.name))
    .filter(Boolean);

  const normalizedServiceQuery = normalizeServiceName(serviceType);
  const serviceSuggestions =
    normalizedServiceQuery.length >= 2
      ? offeredServiceNames.filter((serviceName) =>
          normalizeServiceName(serviceName).includes(normalizedServiceQuery)
        )
      : [];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!serviceInputContainerRef.current?.contains(event.target)) {
        setServiceSuggestionsOpen(false);
        setActiveServiceIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleServiceSelect = (serviceName) => {
    setServiceType(serviceName);
    setServiceSuggestionsOpen(false);
    setActiveServiceIndex(-1);
  };

  const handleServiceChange = (value) => {
    setServiceType(value);
    setServiceSuggestionsOpen(normalizeServiceName(value).length >= 2);
    setActiveServiceIndex(-1);
  };

  const handleServiceKeyDown = (event) => {
    if (event.key === 'Escape') {
      setServiceSuggestionsOpen(false);
      setActiveServiceIndex(-1);
      return;
    }

    if (!serviceSuggestionsOpen || serviceSuggestions.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveServiceIndex(
        (previous) => (previous + 1) % serviceSuggestions.length
      );
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveServiceIndex((previous) =>
        previous <= 0 ? serviceSuggestions.length - 1 : previous - 1
      );
    }

    if (event.key === 'Enter' && activeServiceIndex >= 0) {
      event.preventDefault();
      handleServiceSelect(serviceSuggestions[activeServiceIndex]);
    }
  };

  const handleServiceClear = () => {
    setServiceType('');
    setServiceSuggestionsOpen(false);
    setActiveServiceIndex(-1);
    serviceInputRef.current?.focus();
  };

  const selectedMemberServices =
    selectedMember?.user?.portfolio?.servicesOffered;

  const getServiceId = (service) =>
    typeof service === 'string' ? service : service?._id || service?.id;

  const preferredWorkerWarning = (requestedService) => {
    if (!selectedMember || !Array.isArray(selectedMemberServices)) return false;

    const requestedServiceDoc = offeredServices.find(
      (service) =>
        service?.name &&
        normalizeServiceName(service.name) ===
          normalizeServiceName(requestedService)
    );

    if (!requestedServiceDoc) return false;

    const requestedServiceId = getServiceId(requestedServiceDoc);
    return !selectedMemberServices.some(
      (service) =>
        getServiceId(service)?.toString() === requestedServiceId?.toString()
    );
  };

  const preferredWorkerName =
    selectedMember?.displayName ||
    selectedMember?.user?.name ||
    'Preferred worker';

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

  setBookingType('direct');
  setOwner(providerId);

  const handleSavedAddressSelect = (savedAddress) => {
    // Keep the complete result locally so Continue can pass its ID and
    // coordinates into the shared booking context.
    setSelectedSavedAddress(savedAddress);
    setAddress(savedAddress.formatted);
  };

  const handleAddressChange = (nextAddress) => {
    // Free typing is not yet geocoded in this direct-booking slice. Clear any
    // prior saved selection so an old ID cannot be submitted with new text.
    setAddress(nextAddress);
    setSelectedSavedAddress(null);
  };

  const handleContinue = () => {
    if (!serviceType.trim() || !date || !time) {
      alert('Please complete all required fields before continuing.');
      return;
    }

    const canonicalServiceName = offeredServiceNames.find(
      (serviceName) =>
        normalizeServiceName(serviceName) === normalizeServiceName(serviceType)
    );

    if (!canonicalServiceName) {
      alert(
        `Please choose an offered service. "${serviceType.trim()}" is not available.`
      );
      return;
    }

    setUserService(canonicalServiceName);
    setUserDate(date);
    setUserTime(time);
    setUserLocation(
      selectedSavedAddress
        ? {
            address: selectedSavedAddress.formatted,
            placeId: selectedSavedAddress.placeId,
            addressComponents: selectedSavedAddress.addressComponents,
            savedAddressId: selectedSavedAddress._id,
            lng: selectedSavedAddress.location?.coordinates?.[0],
            lat: selectedSavedAddress.location?.coordinates?.[1],
          }
        : MOCK_ADDRESS
    );
    setSubjectSize('');
    setServiceTasks({});
    setShowConfirmDrawer(true);
  };

  const handleCancel = () => {
    setBookingType(null);
    setOwner(null);
    setUserService('');
    setUserDate('');
    setUserTime('');
    setUserLocation(null);
    setIsServiceSelected(false);
    setSubjectSize('');
    setServiceTasks(null);
    setNote('');
    setShowConfirmDrawer(false);
    onCancel?.();
  };

  const currentRequestedService = serviceType.trim();
  const preferredWorkerDoesNotOfferService = preferredWorkerWarning(
    currentRequestedService
  );

  return (
    <section
      id="get-service-panel"
      className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-5">
        <h3 className="mt-1 text-xl font-semibold text-gray-900">
          Request service from {providerName || 'this provider'}
        </h3>
      </div>

      <div className="service-request-container space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Service type <span className="text-red-500">*</span>
          </label>
          <div ref={serviceInputContainerRef} className="relative w-full">
            <div className="dropdown-container flex items-center gap-2">
              <BriefcaseIcon size={18} className="briefcase-icon" />
              <div>
                <input
                  ref={serviceInputRef}
                  value={serviceType}
                  onChange={(event) => handleServiceChange(event.target.value)}
                  onFocus={() =>
                    setServiceSuggestionsOpen(
                      normalizedServiceQuery.length >= 2
                    )
                  }
                  onKeyDown={handleServiceKeyDown}
                  placeholder="Search service"
                  className="dropdown w-full"
                  autoComplete="off"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={
                    serviceSuggestionsOpen && serviceSuggestions.length > 0
                  }
                />
              </div>

              {serviceType ? (
                <motion.button
                  type="button"
                  onClick={handleServiceClear}
                  initial={{ opacity: 0, scale: 0.8, filter: 'blur(2px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.8, filter: 'blur(2px)' }}
                  transition={{ duration: 0.2 }}
                  className="clear-location"
                  aria-label="Clear service"
                >
                  <X size={18} />
                </motion.button>
              ) : null}
            </div>

            <AnimatePresence>
              {serviceSuggestionsOpen && serviceSuggestions.length > 0 ? (
                <motion.ul
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute z-50 mt-0 w-full rounded-md border border-gray-200 bg-white shadow-md"
                  role="listbox"
                >
                  {serviceSuggestions.map((serviceName, index) => (
                    <li
                      key={serviceName}
                      role="option"
                      aria-selected={index === activeServiceIndex}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        handleServiceSelect(serviceName);
                      }}
                      className={`flex cursor-pointer items-center gap-2 px-4 py-2 text-sm ${
                        index === activeServiceIndex
                          ? 'bg-gray-100'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <BriefcaseIcon
                        size={14}
                        className="briefcase-icon pb-1"
                      />
                      {serviceName}
                    </li>
                  ))}
                </motion.ul>
              ) : null}
            </AnimatePresence>
          </div>
          {preferredWorkerDoesNotOfferService ? (
            <p
              className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
              role="status"
            >
              {preferredWorkerName} does not offer this service.
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Date <span className="text-red-500">*</span>
            </label>
            <div className="input-container">
              <CalendarDays className="calendar-icon h-5 w-5 shrink-0" />
              <ExaltDatePicker
                value={date}
                onChange={setDate}
                className="date-picker"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="direct-booking-time"
              className="text-sm font-medium text-gray-700"
            >
              Time <span className="text-red-500">*</span>
            </label>
            <BookingTimePicker
              id="direct-booking-time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Address <span className="text-red-500">*</span>
          </label>

          <div className="input-container">
            <MapPin className="location-icon h-5 w-5 shrink-0" />
            <AddressSearchInput
              value={address}
              onChange={handleAddressChange}
              onSelect={handleSavedAddressSelect}
              className="location-input w-full bg-transparent"
            />
          </div>
          <p className="text-xs text-gray-500">
            If no saved address is selected, the V0.1 mock address is used.
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={handleCancel}>
          Cancel
        </Button>

        <Button
          type="button"
          className="bg-black text-white hover:bg-gray-800"
          onClick={handleContinue}
        >
          Continue to confirm
        </Button>
      </div>

      <RequestDrawer
        mode="direct-booking"
        open={showConfirmDrawer}
        onOpenChange={setShowConfirmDrawer}
      />
    </section>
  );
}
