const mongoose = require('mongoose');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isValidEmail = (email) =>
  typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email.trim());

const isValidPhone = (phone) =>
  typeof phone === 'string' && /^[+\d\s()-]{7,20}$/.test(phone.trim());

const ALLOWED_PROPERTY_TYPES = [
  'apartment',
  'house',
  'villa',
  'condo',
  'townhouse',
  'commercial',
  'land',
];

const ALLOWED_LISTING_TYPES = ['buy', 'rent'];

const ALLOWED_INQUIRY_STATUSES = ['pending', 'responded', 'closed'];

const parseAmenities = (input) => {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fall through to comma-split parsing.
      }
    }
    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const toPositiveNumber = (val) => {
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : null;
};

const toNonNegativeNumber = (val) => {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : null;
};

module.exports = {
  isValidObjectId,
  isValidEmail,
  isValidPhone,
  ALLOWED_PROPERTY_TYPES,
  ALLOWED_LISTING_TYPES,
  ALLOWED_INQUIRY_STATUSES,
  parseAmenities,
  toPositiveNumber,
  toNonNegativeNumber,
};
