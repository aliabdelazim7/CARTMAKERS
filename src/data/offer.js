// The store offer's terms. Every page reads them from here, so they cannot disagree.
export const OFFER = {
  price: 5000,
  products: 20, // How many we add for the client, not a limit on the store. Say so wherever it appears.
  followUpDays: 14,
};

// Every package and platform, counted from receiving the client's content. Seven working days at most.
export const DELIVERY = '5 لـ 7 أيام عمل';

// Hosting and domain together: in the package price for the first year, then this much a year, in Egyptian pounds.
export const RENEWAL = (1200).toLocaleString('en-US');
