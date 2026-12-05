// Narrative copy for each case study (kept from the original implementation).
export const CASE_NOTES = {
  ipanel: {
    premise: 'A storefront journey on one side. Order and inventory operations on the other.',
    workflowLabel: 'The commerce journey',
    workflow: [
      ['01', 'Explore', 'Browse products, finishes and project references.'],
      ['02', 'Configure', 'Review the product and finish options before adding to the bag.'],
      ['03', 'Prepare an order', 'Move through the bag and checkout details for delivery or pickup.'],
      ['04', 'Protect stock', 'The separate API validates current prices and stock during transactional order creation.'],
    ],
    boundary: 'The frontend and API are separate implementations. The supplied source does not establish a deployed connection between them. The storefront does not process real payments; the backend documents pay-on-delivery or pay-on-pickup orders.',
  },
  'infinity-cts': {
    premise: 'A corporate event-services experience supported by event, inquiry and media workflows.',
    workflowLabel: 'Public experience to administration',
    workflow: [
      ['01', 'Present', 'Public pages explain the company and its event services.'],
      ['02', 'Enquire', 'Inquiry form submissions are recorded in Supabase.'],
      ['03', 'Authenticate', 'Supabase Auth and an admin-user check guard the management experience.'],
      ['04', 'Maintain', 'Authorized workflows manage event records, image uploads, ordering and cover images.'],
    ],
    boundary: 'The project documents Supabase-backed inquiry and event administration. Automatic SMTP notifications are not implemented.',
  },
  metrosync: {
    premise: 'Station-specific updates, delivered to passengers without asking them to refresh.',
    workflowLabel: 'One update, one station audience',
    workflow: [
      ['01', 'Select', 'A passenger selects a metro station and joins its live room.'],
      ['02', 'Authorize', 'A dispatcher signs in before creating a station announcement.'],
      ['03', 'Publish', 'The Express API validates the protected request.'],
      ['04', 'Deliver', 'Socket.IO sends the update to viewers in the matching station room.'],
    ],
    boundary: 'The repository includes Jest/Supertest coverage for station listing, login and unauthorized announcement creation. The visualisation is a source-based interaction model, not an interface capture or live data.',
  },
  'ecommerce-api': {
    premise: 'A focused backend contract for product records and shopping-cart items.',
    workflowLabel: 'Request to persisted resource',
    workflow: [
      ['01', 'Route', 'Resource-oriented Express routes define product and cart operations.'],
      ['02', 'Validate', 'ObjectId middleware rejects malformed identifiers before database operations.'],
      ['03', 'Coordinate', 'Controllers check records and coordinate Mongoose operations.'],
      ['04', 'Respond', 'Explicit not-found and error handling keep API outcomes understandable.'],
    ],
    boundary: 'This API does not include authentication or a production checkout/payment flow. The request visualisation is a source-based model, not a live API console.',
  },
};
