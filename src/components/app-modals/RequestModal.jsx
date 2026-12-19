import { useEffect, useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Progress } from '@/components/ui/progress';
import { useServiceWSRequest } from '@/api/context/ServiceRequestSocketContext';

const getAddress = (requestData) => {
  if (!requestData || typeof requestData !== 'object') {
    return 'Address not provided';
  }

  const forAddress = requestData.forAddress.formatted;

  if (typeof forAddress === 'string' && forAddress.trim()) {
    return forAddress.trim();
  }

  const addressObject =
    requestData.address && typeof requestData.address === 'object'
      ? requestData.address
      : requestData.location && typeof requestData.location === 'object'
        ? requestData.location
        : null;

  if (!addressObject) {
    return 'Address not provided';
  }

  const parts = [
    addressObject.street,
    addressObject.suburb,
    addressObject.city,
    addressObject.state,
    addressObject.postalCode,
    addressObject.country,
  ].filter(Boolean);

  return parts.length ? parts.join(', ') : 'Address not provided';
};

export default function RequestModal({
  open,
  onOpenChange,
  requestData,
  actions = {},
}) {
  const [progress, setProgress] = useState(100);
  const [closingCountdown, setClosingCountdown] = useState(null);

  const { requestAccepted, requestTaken, requestAwarded, requestCreated } =
    useServiceWSRequest();

  const acceptedProvider =
    requestAccepted?.request?.provider ||
    requestAccepted?.provider ||
    requestAccepted?.serviceProvider ||
    requestAccepted?.acceptedBy ||
    null;

  const acceptedProviderAvatar =
    acceptedProvider?.profile?.avatarUrl || acceptedProvider?.avatarUrl;
  const acceptedProviderName = acceptedProvider?.name || 'Name Loading...';

  const clientName = requestData?.client?.name || 'Unknown user';
  const serviceName = requestData?.service?.name || 'Unknown service';
  const address = getAddress(requestData);
  const noNearbyProviders =
    requestCreated?.matching?.outcome === 'no_nearby_providers';

  const acceptAction = actions.accept || {};
  const ignoreAction = actions.ignore || {};
  const ignoreOnClick = ignoreAction.onClick;
  const timeoutSeconds = requestData?.pingTimeInSeconds || 30;

  // Request response timer
  useEffect(() => {
    if (
      !open ||
      !requestData ||
      requestCreated ||
      requestTaken ||
      requestAwarded ||
      requestAccepted
    )
      return;

    setProgress(100);
    setClosingCountdown(null);

    const totalTime = timeoutSeconds * 1000;
    const start = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const percentage = Math.max(100 - (elapsed / totalTime) * 100, 0);

      setProgress(percentage);

      if (percentage <= 0) {
        clearInterval(interval);
        ignoreOnClick?.();
        onOpenChange(false);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [
    open,
    requestCreated,
    requestTaken,
    requestAwarded,
    requestAccepted,
    requestData,
    timeoutSeconds,
    ignoreOnClick,
    onOpenChange,
  ]);

  // Closing countdown when request taken
  useEffect(() => {
    if (!requestTaken || !open) return;

    setClosingCountdown(6);

    const interval = setInterval(() => {
      setClosingCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onOpenChange(false);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [requestTaken, open, onOpenChange]);

  // Closing countdown when request awarded
  useEffect(() => {
    if (!requestAwarded || !open) return;

    setClosingCountdown(60);

    const interval = setInterval(() => {
      setClosingCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onOpenChange(false);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [requestAwarded, open, onOpenChange]);

  const handleAccept = () => {
    acceptAction.onClick?.();
  };

  const handleIgnore = () => {
    if (!requestCreated) ignoreAction.onClick?.();
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-white">
        <AlertDialogHeader className="items-center text-center">
          <AlertDialogTitle className="flex w-full justify-center">
            {requestAwarded
              ? 'Request awarded'
              : requestAccepted
                ? 'Request Accepted'
                : requestCreated
                  ? noNearbyProviders
                    ? 'No nearby providers'
                    : ''
                  : requestTaken
                    ? ''
                    : 'New request'}
          </AlertDialogTitle>

          <AlertDialogDescription asChild>
            <div className="space-y-2 text-sm text-foreground w-full">
              {requestAwarded ? (
                <div className="text-center space-y-2">
                  <div className="mx-4 font-medium">
                    <span className="font-medium">
                      {requestAwarded.request.service.name} service for
                    </span>{' '}
                    {requestAwarded.request.forAddress.formatted}
                  </div>
                  <div className="flex items-center justify-center w-full">
                    {requestAwarded.request.client.profile.avatarUrl ? (
                      <img
                        src={requestAwarded.request.client.profile.avatarUrl}
                        alt={
                          requestAwarded.request.client.name || 'User avatar'
                        }
                        className="w-10 h-10 rounded-lg mr-2 object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-300 mr-2" />
                    )}
                    {requestAwarded.request.client?.name || 'Name Loading...'}
                  </div>
                  <div className="text-xs text-muted-foreground"></div>
                </div>
              ) : requestAccepted ? (
                <div className="text-center space-y-2">
                  <div className="text-green-600 font-medium">By</div>
                  <div className="flex items-center justify-center w-full">
                    {acceptedProviderAvatar ? (
                      <img
                        src={acceptedProviderAvatar}
                        alt={acceptedProviderName || 'User avatar'}
                        className="w-10 h-10 rounded-lg mr-2 object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-300 mr-2" />
                    )}
                    {acceptedProviderName}
                  </div>
                  <div className="text-xs text-muted-foreground mt-9">
                    Go to dashboard to see details
                  </div>
                </div>
              ) : requestCreated ? (
                noNearbyProviders ? (
                  <div className="flex flex-col items-center justify-center gap-6 w-full">
                    <div className="text-xl font-bold text-gray-600">
                      No nearby providers found
                    </div>
                    <div className="space-y-1 text-center">
                      <div>
                        No available providers matching this request were found
                        within {requestCreated.matching.radiusKm} km of this
                        address.
                      </div>
                    </div>
                    <AlertDialogAction onClick={() => onOpenChange(false)}>
                      Close
                    </AlertDialogAction>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-6 w-full">
                    <div className="text-xl font-bold text-gray-600 animate-pulse">
                      Looking for providers...
                    </div>
                    <div className="space-y-1">
                      <div>
                        <span className="font-medium">
                          {requestCreated.service.name} service for
                        </span>{' '}
                        {requestCreated.forAddress.formatted}
                      </div>
                    </div>
                    <div
                      className="relative ml-3 h-1 w-full overflow-hidden rounded-full bg-blue-100"
                      style={{
                        WebkitMaskImage:
                          'linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)',
                        maskImage:
                          'linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)',
                      }}
                    >
                      <div
                        className="h-full w-1/2 bg-blue-400"
                        style={{
                          animation:
                            'request-modal-pingpong 3.2s ease-in-out infinite',
                        }}
                      />
                    </div>
                    <style>
                      {`
                      @keyframes request-modal-pingpong {
                        0% { transform: translateX(-10%); }
                        50% { transform: translateX(110%); }
                        100% { transform: translateX(-10%); }
                      }
                    `}
                    </style>
                    <AlertDialogCancel
                      onClick={handleIgnore}
                      disabled={ignoreAction.disabled}
                    >
                      {ignoreAction.label || 'Cancel'}
                    </AlertDialogCancel>
                  </div>
                )
              ) : requestTaken ? (
                <div className="flex items-center justify-center w-full">
                  <div className="text-xl font-bold text-gray-600">
                    Request Taken
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div>
                    <span className="font-medium">User:</span> {clientName}
                  </div>
                  <div>
                    <span className="font-medium">Service:</span> {serviceName}
                  </div>
                  <div>
                    <span className="font-medium">Address:</span> {address}
                  </div>
                </div>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>

        {!requestTaken &&
          !requestAwarded &&
          !requestAccepted &&
          !requestCreated && (
            <>
              <p className="text-xs text-muted-foreground text-center">
                {Math.ceil((progress / 100) * timeoutSeconds)}s remaining
              </p>

              <Progress
                value={progress}
                className="w-full h-1 [&>[data-slot=progress-indicator]]:bg-blue-400 bg-blue-100"
              />
            </>
          )}

        <AlertDialogFooter className="justify-center sm:justify-center">
          {!requestTaken &&
            !requestAwarded &&
            !requestAccepted &&
            !requestCreated && (
              <>
                <AlertDialogCancel
                  onClick={handleIgnore}
                  disabled={ignoreAction.disabled}
                >
                  {ignoreAction.label || 'Ignore'}
                </AlertDialogCancel>

                <AlertDialogAction
                  onClick={handleAccept}
                  disabled={acceptAction.disabled}
                >
                  {acceptAction.label || 'Accept'}
                </AlertDialogAction>
              </>
            )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
