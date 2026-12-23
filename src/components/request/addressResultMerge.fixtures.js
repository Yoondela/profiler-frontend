export const savedAddressFixture = {
  _id: 'saved-address-1',
  formatted: '5 Bridlepath Road, East London',
};

export const googlePredictionFixture = {
  placeId: 'google-place-1',
  description: '10 Oxford Street, East London',
};

export const addressResultMergeFixture = {
  savedAddresses: [savedAddressFixture],
  googlePredictions: [googlePredictionFixture],
};
