// Keep result normalization separate from rendering so saved and future Google
// predictions can share one dropdown, ordering rule, and keyboard model.
export const mergeAddressResults = ({
  savedAddresses = [],
  googlePredictions = [],
} = {}) => [
  ...savedAddresses.map((address) => ({
    source: 'saved',
    id: address._id,
    formatted: address.formatted,
    address,
  })),
  ...googlePredictions.map((prediction) => ({
    source: 'google',
    id: `google:${prediction.placeId}`,
    formatted: prediction.formatted || prediction.description,
    prediction,
  })),
];
