const Favourite = require('../models/Favourite');
const Property = require('../models/Property');
const { isValidObjectId } = require('../utils/validators');

// @desc    Get current user's favourite properties
// @route   GET /api/favourites
// @access  Private
const getFavourites = async (req, res) => {
  const favourites = await Favourite.find({ user: req.user._id })
    .populate({
      path: 'property',
      populate: { path: 'owner', select: 'name email phone' },
    })
    .sort({ createdAt: -1 });

  // Filter out favourites pointing to deleted or unapproved properties
  const validFavourites = favourites.filter(
    (fav) => fav.property && fav.property.status === 'approved'
  );

  res.json({
    success: true,
    favourites: validFavourites,
    propertyIds: validFavourites.map((fav) => fav.property._id.toString()),
  });
};

// @desc    Add a property to favourites
// @route   POST /api/favourites/:propertyId
// @access  Private
const addFavourite = async (req, res) => {
  const { propertyId } = req.params;
  if (!isValidObjectId(propertyId)) {
    res.status(400);
    throw new Error('Invalid property ID.');
  }

  const property = await Property.findById(propertyId);
  if (!property || property.status !== 'approved') {
    res.status(404);
    throw new Error('Property not found or unavailable.');
  }

  const favourite = await Favourite.findOneAndUpdate(
    { user: req.user._id, property: propertyId },
    { user: req.user._id, property: propertyId },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  res.status(201).json({
    success: true,
    message: 'Property added to favourites.',
    favourite,
  });
};

// @desc    Remove a property from favourites
// @route   DELETE /api/favourites/:propertyId
// @access  Private
const removeFavourite = async (req, res) => {
  const { propertyId } = req.params;
  if (!isValidObjectId(propertyId)) {
    res.status(400);
    throw new Error('Invalid property ID.');
  }

  await Favourite.findOneAndDelete({
    user: req.user._id,
    property: propertyId,
  });

  res.json({
    success: true,
    message: 'Property removed from favourites.',
  });
};

module.exports = { getFavourites, addFavourite, removeFavourite };
