import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from '@/components/ui/drawer';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useServiceRequest } from '../contexts/ServiceRequestContext';
import { useServiceBooking } from '../contexts/ServiceBookingContext';
import { usePublicPageStore } from '@/components/public-profile/publicPageStore';
import { useApiClient } from '@/api/useApiClient';
import { createBooking, createDirectBooking } from '@/api/sync/SyncBooking';
import { createRequest } from '@/api/sync/SyncRequest';
import { useServiceWSRequest } from '@/api/context/ServiceRequestSocketContext';
import { ArrowUp } from 'lucide-react';

export function RequestDrawer({ mode, open, onOpenChange }) {
  console.log('RequestDrawer mode:', mode);
  const bookingState = useServiceBooking();
  const requestState = useServiceRequest();
  const { showRequestCreated } = useServiceWSRequest();
  const selectedMember = usePublicPageStore((state) => state.selectedMember);
  const [sending, setSending] = useState(false);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [localNote, setLocalNote] = useState(null);
  const api = useApiClient();

  const preferedProviderName = selectedMember?.displayName || null;

  // Shared state depending on mode
  const {
    userService,
    userLocation,
    subjectSize,
    serviceTasks,
    setNote,
    note,
    bookingPayload,
    requestPayload,
  } = mode === 'booking' || mode === 'direct-booking' ? bookingState : requestState;

  console.log('RequestDrawer state:', {
    userService,
    userLocation,
    subjectSize,
    serviceTasks,
    note,
    bookingPayload,
    requestPayload,
  });

  const handleConfirm = () => {
    console.log(
      'Confirming with payload:',
      requestPayload 
    );
    try {
      if (mode === 'booking') {
        // Call createBooking API
        createBooking(api, bookingPayload)
          .then((data) => {
            console.log('✅ Booking created:', data);
            alert('Booking successfully created!');
          })
          .catch((err) => {
            console.error('❌ createBooking failed', err);
            const message =
              err?.data?.message || err?.message || 'Something went wrong';
            alert(`Booking failed: ${message}`);
          });
      } else if (mode === 'direct-booking') {
        // Call createDirectBooking API
        createDirectBooking(api, bookingPayload)
          .then((data) => {
            console.log('✅ Booking created:', data);
            alert('Booking successfully created!');
          })
          .catch((err) => {
            console.error('❌ createBooking failed', err);
            const message =
              err?.data?.message || err?.message || 'Something went wrong';
            alert(`Booking failed: ${message}`);
          });
      } else if (mode === 'request') {
        if (submittingRequest) return;

        setSubmittingRequest(true);
        createRequest(api, requestPayload)
          .then((data) => {
            console.log('✅ Request created:', data);
            showRequestCreated(data);
            onOpenChange(false);
          })
          .catch((err) => {
            console.error('❌ createRequest failed', err);
            const message =
              err?.data?.message || err?.message || 'Something went wrong';
            console.log(`Request failed: ${message}`);
            alert(`Request failed: ${message}`);
          })
          .finally(() => {
            setSubmittingRequest(false);
          });
      }
    } catch (err) {
      console.error('Error during confirmation:', err);
      alert('An error occurred. Please try again.');
    }
  };

  const handleNotechange = (e) => {
    setNote(e.target.value);
    setLocalNote(e.target.value);
  };

  const handleNoteSubmit = () => {
    if (!note || sending) return;
    setSending(true);
    console.log('Note submitted:', note);
    setTimeout(() => {
      setLocalNote('');
      setSending(false);
    }, 250);
  };

  return (
    <div className="flex justify-center items-center">
      <Drawer open={open} onOpenChange={onOpenChange} className="bg-white">
        <DrawerContent className="bg-white">
          <DrawerHeader className="mt-3">
            <DrawerTitle>Confirm request</DrawerTitle>
            <DrawerDescription>
              You're requesting a <strong>{userService}</strong> service for{' '}
              <strong>{userLocation?.address}</strong>.
              {bookingPayload?.preferedProvider && (
                <p>
                  Your preferred provider is{' '}
                  <strong>{preferedProviderName}</strong>.
                </p>
              )}
            </DrawerDescription>
          </DrawerHeader>

          <DrawerFooter>
            <div className="flex justify-center">
              <Button
                variant="outline"
                className="w-auto bg-black text-white cursor-pointer"
                onClick={handleConfirm}
                disabled={mode === 'request' && submittingRequest}
              >
                {submittingRequest ? 'Submitting...' : 'Confirm'}
              </Button>
            </div>
          </DrawerFooter>

          {/* NOTE FIELD */}
          <div className="flex justify-center w-full p-0 m-0">
            <div className="relative lg:w-120 sm:w-70 w-50 mb-5">
              <Textarea
                placeholder="You can leave them a message here"
                className={`w-full pr-14 transition-all duration-200 ${
                  sending ? 'opacity-60 scale-[0.98]' : 'opacity-100 scale-100'
                }`}
                value={localNote}
                onChange={handleNotechange}
              />
              <Button
                variant="outline"
                disabled={sending}
                className={`
                  absolute 
                  bottom-2 
                  right-2 
                  h-10 
                  w-10 
                  rounded-full 
                  bg-black 
                  text-white 
                  flex 
                  items-center 
                  justify-center
                  cursor-pointer
                  transition-all
                  duration-200
                    ${sending ? 'scale-75 opacity-60' : 'scale-100'}
                  `}
                onClick={handleNoteSubmit}
              >
                <ArrowUp className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
