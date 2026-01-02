/**
 * Shipping Carriers Configuration
 * 
 * This file makes it easy to add new shipping carriers.
 * Each carrier needs:
 * - name: Display name
 * - code: Internal code (must match what's stored in database)
 * - trackingUrl: URL template with {tracking_number} placeholder
 */

export interface ShippingCarrier {
  name: string;
  code: string;
  trackingUrl: string;
}

export const shippingCarriers: ShippingCarrier[] = [
  {
    name: 'DHL',
    code: 'DHL',
    trackingUrl: 'https://www.dhl.de/de/privatkunden.html?piececode={tracking_number}',
  },
  {
    name: 'DPD',
    code: 'DPD',
    trackingUrl: 'https://www.dpd.com/de/en/tracking.html?parcel={tracking_number}',
  },
  {
    name: 'Hermes',
    code: 'Hermes',
    trackingUrl: 'https://www.myhermes.de/parcel-tracking?parcel={tracking_number}',
  },
  {
    name: 'GLS',
    code: 'GLS',
    trackingUrl: 'https://gls-group.eu/DE/en/parcel-tracking?match={tracking_number}',
  },
];

/**
 * Get carrier by code
 */
export const getCarrierByCode = (code: string): ShippingCarrier | undefined => {
  return shippingCarriers.find(carrier => carrier.code === code);
};

/**
 * Get tracking URL for a carrier and tracking number
 */
export const getTrackingUrl = (carrierCode: string, trackingNumber: string): string | null => {
  const carrier = getCarrierByCode(carrierCode);
  if (!carrier) return null;
  
  return carrier.trackingUrl.replace('{tracking_number}', encodeURIComponent(trackingNumber));
};

/**
 * Get all carrier codes as an array
 */
export const getCarrierCodes = (): string[] => {
  return shippingCarriers.map(carrier => carrier.code);
};

