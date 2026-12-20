const fs = require('fs');
const path = require('path');
const Property = require('../models/Property');
const Favourite = require('../models/Favourite');
const Inquiry = require('../models/Inquiry');
const { uploadsDir } = require('../middleware/uploadMiddleware');
const {
  isValidObjectId,
  ALLOWED_PROPERTY_TYPES,
  ALLOWED_LISTING_TYPES,
  parseAmenities,
  toPositiveNumber,
  toNonNegativeNumber,
} = require('../utils/validators');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const removeLocalUploadedFiles = (images = []) => {
  images.forEach((imgPath) => {
    if (typeof imgPath === 'string' && imgPath.startsWith('/uploads/')) {
      const filename = path.basename(imgPath);
      const fullPath = path.join(uploadsDir, filename);
      fs.promises.unlink(fullPath).catch(() => {});
    }
  });
};

const cleanupTempUploads = (files = []) => {
  files.forEach((file) => {
    if (file && file.path) {
      fs.promises.unlink(file.path).catch(() => {});
    }
  });
};

const createValidationError = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const assertObjectBody = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createValidationError('Request body must be a JSON object or form data.');
  }
};

const assertQueryStrings = (query, fields) => {
  fields.forEach((field) => {
    if (query[field] !== undefined && typeof query[field] !== 'string') {
      throw createValidationError(`Query parameter "${field}" must be a single string value.`);
    }
  });
};

const getRequiredText = (value, field, minLength, maxLength) => {
  if (typeof value !== 'string') {
    throw createValidationError(`${field} must be text.`);
  }

  const trimmed = value.trim();
  if (trimmed.length < minLength) {
    throw createValidationError(`${field} must be at least ${minLength} characters.`);
  }
  if (trimmed.length > maxLength) {
    throw createValidationError(`${field} cannot exceed ${maxLength} characters.`);
  }
  return trimmed;
};

// @desc    Get approved properties with search, filters, sorting, pagination
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res) => {
  assertQueryStrings(req.query, [
    'search',
    'location',
    'listingType',
    'propertyType',
    'minPrice',
    'maxPrice',
    'bedrooms',
    'bathrooms',
    'minArea',
    'maxArea',
    'featured',
    'sort',
    'page',
    'limit',
  ]);

  const {
    search,
    location,
    listingType,
    propertyType,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    minArea,
    maxArea,
    featured,
    sort = 'latest',
    page = 1,
    limit = 9,
  } = req.query;

  const filter = { status: 'approved' };

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { title: regex },
      { location: regex },
      { address: regex },
      { description: regex },
    ];
  }

  if (location && location.trim()) {
    filter.location = new RegExp(escapeRegex(location.trim()), 'i');
  }

  if (listingType && ALLOWED_LISTING_TYPES.includes(listingType.toLowerCase())) {
    filter.listingType = listingType.toLowerCase();
  }

  if (propertyType && ALLOWED_PROPERTY_TYPES.includes(propertyType.toLowerCase())) {
    filter.propertyType = propertyType.toLowerCase();
  }

  const parsedMin = toNonNegativeNumber(minPrice);
  const parsedMax = toNonNegativeNumber(maxPrice);
  if (parsedMin !== null || parsedMax !== null) {
    filter.price = {};
    if (parsedMin !== null) filter.price.$gte = parsedMin;
    if (parsedMax !== null) filter.price.$lte = parsedMax;
  }

  const parsedBeds = toNonNegativeNumber(bedrooms);
  if (parsedBeds !== null && parsedBeds > 0) {
    filter.bedrooms = { $gte: parsedBeds };
  }

  const parsedBaths = toNonNegativeNumber(bathrooms);
  if (parsedBaths !== null && parsedBaths > 0) {
    filter.bathrooms = { $gte: parsedBaths };
  }

  const parsedMinArea = toNonNegativeNumber(minArea);
  const parsedMaxArea = toNonNegativeNumber(maxArea);
  if (parsedMinArea !== null || parsedMaxArea !== null) {
    filter.area = {};
    if (parsedMinArea !== null && parsedMinArea > 0) filter.area.$gte = parsedMinArea;
    if (parsedMaxArea !== null && parsedMaxArea > 0) filter.area.$lte = parsedMaxArea;
  }

  if (featured === 'true') {
    filter.featured = true;
  }

  const sortMap = {
    latest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
  };
  const sortOption = sortMap[sort] || sortMap.latest;

  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const perPage = Math.min(48, Math.max(1, parseInt(limit, 10) || 9));
  const skip = (currentPage - 1) * perPage;

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('owner', 'name email phone role')
      .sort(sortOption)
      .skip(skip)
      .limit(perPage),
    Property.countDocuments(filter),
  ]);

  res.json({
    success: true,
    properties,
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      pages: Math.ceil(total / perPage) || 1,
    },
  });
};

// @desc    Get properties owned by the signed-in Owner/Agent (or all if Admin)
// @route   GET /api/properties/mine
// @access  Private (owner, admin)
const getMyProperties = async (req, res) => {
  const { status } = req.query;
  assertQueryStrings(req.query, ['status']);
  const isAdmin = req.user.role === 'admin';
  const filter = isAdmin ? {} : { owner: req.user._id };

  if (status) {
    const normalizedStatus = status.toLowerCase();
    if (!['pending', 'approved', 'rejected'].includes(normalizedStatus)) {
      throw createValidationError('Status must be pending, approved, or rejected.');
    }
    filter.status = normalizedStatus;
  }

  const [properties, statsRows, inquiryCount] = await Promise.all([
    Property.find(filter).sort({ createdAt: -1 }),
    Property.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Inquiry.countDocuments(isAdmin ? {} : { owner: req.user._id }),
  ]);

  const counts = { total: 0, approved: 0, pending: 0, rejected: 0 };
  statsRows.forEach((row) => {
    counts[row._id] = row.count;
    counts.total += row.count;
  });

  res.json({
    success: true,
    properties,
    stats: {
      ...counts,
      inquiries: inquiryCount,
    },
  });
};

// @desc    Get single property by ID
// @route   GET /api/properties/:id
// @access  Public for approved; Owner/Admin for pending/rejected
const getPropertyById = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400);
    throw new Error('Invalid property ID.');
  }

  const property = await Property.findById(id).populate('owner', 'name email phone role createdAt');
  if (!property) {
    res.status(404);
    throw new Error('Property not found.');
  }

  const isOwner =
    req.user &&
    property.owner &&
    property.owner._id &&
    property.owner._id.toString() === req.user._id.toString();
  const isAdmin = req.user && req.user.role === 'admin';

  if (property.status !== 'approved' && !isOwner && !isAdmin) {
    res.status(403);
    throw new Error('This property listing is not publicly available.');
  }

  // Fetch up to 3 similar approved properties
  const similar = await Property.find({
    _id: { $ne: property._id },
    status: 'approved',
    $or: [
      { propertyType: property.propertyType },
      { listingType: property.listingType, location: new RegExp(escapeRegex(property.location.split(',')[0].trim()), 'i') },
    ],
  })
    .select('title price listingType propertyType location bedrooms bathrooms area images featured createdAt')
    .sort({ createdAt: -1 })
    .limit(3);

  res.json({
    success: true,
    property,
    similar,
  });
};

// @desc    Create a new property listing (always starts as Pending)
// @route   POST /api/properties
// @access  Private (owner, admin)
const createProperty = async (req, res) => {
  const uploadedFiles = req.files || [];

  try {
    assertObjectBody(req.body);

    const {
      title,
      description,
      propertyType,
      listingType,
      price,
      location,
      address,
      bedrooms,
      bathrooms,
      area,
      amenities,
    } = req.body;

    const normalizedTitle = getRequiredText(title, 'Property title', 5, 120);
    const normalizedDescription = getRequiredText(description, 'Property description', 20, 3000);
    const normalizedLocation = getRequiredText(location, 'Location', 1, 120);
    const normalizedAddress = getRequiredText(address, 'Address', 1, 250);

    if (typeof propertyType !== 'string') {
      throw createValidationError('Property type must be text.');
    }
    const normalizedPropertyType = propertyType.toLowerCase().trim();
    if (!ALLOWED_PROPERTY_TYPES.includes(normalizedPropertyType)) {
      res.status(400);
      throw new Error(`Invalid property type. Allowed: ${ALLOWED_PROPERTY_TYPES.join(', ')}.`);
    }

    if (typeof listingType !== 'string') {
      throw createValidationError('Listing type must be text.');
    }
    const normalizedListingType = listingType.toLowerCase().trim();
    if (!ALLOWED_LISTING_TYPES.includes(normalizedListingType)) {
      res.status(400);
      throw new Error('Listing type must be "buy" or "rent".');
    }

    const numericPrice = toPositiveNumber(price);
    const numericBeds = toNonNegativeNumber(bedrooms);
    const numericBaths = toNonNegativeNumber(bathrooms);
    const numericArea = toPositiveNumber(area);

    if (!numericPrice) {
      res.status(400);
      throw new Error('Please provide a valid positive price.');
    }
    if (numericBeds === null || numericBaths === null) {
      res.status(400);
      throw new Error('Bedrooms and bathrooms must be non-negative numbers.');
    }
    if (!numericArea) {
      res.status(400);
      throw new Error('Please provide a valid positive area in sq ft.');
    }
    const uploadedImagePaths = uploadedFiles.map((file) => `/uploads/${file.filename}`);

    // Owners cannot self-approve or force featured status.
    const property = await Property.create({
      title: normalizedTitle,
      description: normalizedDescription,
      propertyType: normalizedPropertyType,
      listingType: normalizedListingType,
      price: numericPrice,
      location: normalizedLocation,
      address: normalizedAddress,
      bedrooms: numericBeds,
      bathrooms: numericBaths,
      area: numericArea,
      amenities: parseAmenities(amenities),
      images: uploadedImagePaths,
      owner: req.user._id,
      status: 'pending',
      featured: false,
    });

    res.status(201).json({
      success: true,
      message: 'Property submitted successfully and is pending admin approval.',
      property,
    });
  } catch (error) {
    cleanupTempUploads(uploadedFiles);
    throw error;
  }
};

// @desc    Update property listing (Owner of property or Admin only)
// @route   PUT /api/properties/:id
// @access  Private (owner, admin)
const updateProperty = async (req, res) => {
  const uploadedFiles = req.files || [];

  try {
    assertObjectBody(req.body);

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid property ID.');
    }

    const property = await Property.findById(id);
    if (!property) {
      res.status(404);
      throw new Error('Property not found.');
    }

    const isOwner = property.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      res.status(403);
      throw new Error('You are not authorized to edit this property.');
    }

    const {
      title,
      description,
      propertyType,
      listingType,
      price,
      location,
      address,
      bedrooms,
      bathrooms,
      area,
      amenities,
      existingImages,
    } = req.body;

    if (title !== undefined) {
      property.title = getRequiredText(title, 'Property title', 5, 120);
    }

    if (description !== undefined) {
      property.description = getRequiredText(description, 'Property description', 20, 3000);
    }

    if (propertyType !== undefined) {
      if (typeof propertyType !== 'string') {
        throw createValidationError('Property type must be text.');
      }
      const normalized = propertyType.toLowerCase().trim();
      if (!ALLOWED_PROPERTY_TYPES.includes(normalized)) {
        res.status(400);
        throw new Error('Invalid property type.');
      }
      property.propertyType = normalized;
    }

    if (listingType !== undefined) {
      if (typeof listingType !== 'string') {
        throw createValidationError('Listing type must be text.');
      }
      const normalized = listingType.toLowerCase().trim();
      if (!ALLOWED_LISTING_TYPES.includes(normalized)) {
        res.status(400);
        throw new Error('Listing type must be "buy" or "rent".');
      }
      property.listingType = normalized;
    }

    if (price !== undefined) {
      const numericPrice = toPositiveNumber(price);
      if (!numericPrice) {
        res.status(400);
        throw new Error('Price must be greater than zero.');
      }
      property.price = numericPrice;
    }

    if (location !== undefined) {
      property.location = getRequiredText(location, 'Location', 1, 120);
    }

    if (address !== undefined) {
      property.address = getRequiredText(address, 'Address', 1, 250);
    }

    if (bedrooms !== undefined) {
      const numericBeds = toNonNegativeNumber(bedrooms);
      if (numericBeds === null) {
        res.status(400);
        throw new Error('Bedrooms must be a non-negative number.');
      }
      property.bedrooms = numericBeds;
    }

    if (bathrooms !== undefined) {
      const numericBaths = toNonNegativeNumber(bathrooms);
      if (numericBaths === null) {
        res.status(400);
        throw new Error('Bathrooms must be a non-negative number.');
      }
      property.bathrooms = numericBaths;
    }

    if (area !== undefined) {
      const numericArea = toPositiveNumber(area);
      if (!numericArea) {
        res.status(400);
        throw new Error('Area must be greater than zero.');
      }
      property.area = numericArea;
    }

    if (amenities !== undefined) {
      property.amenities = parseAmenities(amenities);
    }

    // Handle retained existing images + newly uploaded images
    let retainedImages = property.images;
    if (existingImages !== undefined) {
      let parsed = existingImages;
      if (typeof existingImages === 'string') {
        try {
          parsed = JSON.parse(existingImages);
        } catch {
          throw createValidationError('Existing images must be a valid JSON array.');
        }
      }
      if (!Array.isArray(parsed) || parsed.some((img) => typeof img !== 'string')) {
        throw createValidationError('Existing images must be a list of image paths.');
      }
      const allowedSet = new Set(property.images);
      retainedImages = parsed.filter((img) => allowedSet.has(img));
    }

    const removedImages = property.images.filter((img) => !retainedImages.includes(img));
    const newImagePaths = uploadedFiles.map((file) => `/uploads/${file.filename}`);
    property.images = [...retainedImages, ...newImagePaths].slice(0, 12);

    // Whenever a non-admin owner edits an approved or rejected listing, require admin re-approval.
    let requiresReview = false;
    if (!isAdmin && (property.status === 'approved' || property.status === 'rejected')) {
      property.status = 'pending';
      property.featured = false;
      property.rejectionReason = '';
      requiresReview = true;
    }

    await property.save();
    removeLocalUploadedFiles(removedImages);

    res.json({
      success: true,
      message: requiresReview
        ? 'Property updated and submitted for admin re-approval.'
        : 'Property updated successfully.',
      property,
    });
  } catch (error) {
    cleanupTempUploads(uploadedFiles);
    throw error;
  }
};

// @desc    Delete property listing (Owner of property or Admin only)
// @route   DELETE /api/properties/:id
// @access  Private (owner, admin)
const deleteProperty = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400);
    throw new Error('Invalid property ID.');
  }

  const property = await Property.findById(id);
  if (!property) {
    res.status(404);
    throw new Error('Property not found.');
  }

  const isOwner = property.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error('You are not authorized to delete this property.');
  }

  const imagesToRemove = [...property.images];

  await Promise.all([
    Favourite.deleteMany({ property: property._id }),
    Inquiry.deleteMany({ property: property._id }),
    property.deleteOne(),
  ]);

  removeLocalUploadedFiles(imagesToRemove);

  res.json({
    success: true,
    message: 'Property deleted successfully.',
  });
};

module.exports = {
  getProperties,
  getMyProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
};
