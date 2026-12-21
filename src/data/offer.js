// The store offer's terms. Every page reads them from here, so they cannot disagree.
export const OFFER = {
  price: 5000,
  products: 20,
  delivery: '7 أيام عمل',
  followUpDays: 14,
};

// Hosting and domain together: in the package price for the first year, then this much a year, in Egyptian pounds.
export const RENEWAL = (1200).toLocaleString('en-US');
