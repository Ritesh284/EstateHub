const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');
const Favourite = require('../models/Favourite');
const { uploadsDir } = require('../middleware/uploadMiddleware');
const { isValidObjectId } = require('../utils/validators');

const removeLocalUploadedFiles = (images = []) => {
  images.forEach((imgPath) => {
    if (typeof imgPath === 'string' && imgPath.startsWith('/uploads/')) {
      const fullPath = path.join(uploadsDir, path.basename(imgPath));
      fs.promises.unlink(fullPath).catch(() => {});
    }
  });
};

// @desc    Admin dashboard overview metrics
// @route   GET /api/admin/dashboard
// @access  Private (admin)
const getDashboardStats = async (_req, res) => {
  const [
    totalUsers,
    totalCustomers,
    totalOwners,
    totalProperties,
    pendingProperties,
    approvedProperties,
    rejectedProperties,
    totalInquiries,
    recentPending,
    recentInquiries,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'owner' }),
    Property.countDocuments(),
    Property.countDocuments({ status: 'pending' }),
    Property.countDocuments({ status: 'approved' }),
    Property.countDocuments({ status: 'rejected' }),
    Inquiry.countDocuments(),
    Property.find({ status: 'pending' })
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(5),
    Inquiry.find()
      .populate('property', 'title location')
      .populate('customer', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalCustomers,
      totalOwners,
      totalProperties,
      pendingProperties,
      approvedProperties,
      rejectedProperties,
      totalInquiries,
    },
    recentPending,
    recentInquiries,
  });
};

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private (admin)
const getAllUsers = async (req, res) => {
  const { role } = req.query;
  const filter = {};
  if (role && ['customer', 'owner', 'admin'].includes(role.toLowerCase())) {
    filter.role = role.toLowerCase();
  }

  const users = await User.find(filter).select('-password').sort({ createdAt: -1 });

  res.json({
    success: true,
    users,
  });
};

// @desc    Get all properties for admin moderation
// @route   GET /api/admin/properties
// @access  Private (admin)
const getAllProperties = async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && ['pending', 'approved', 'rejected'].includes(status.toLowerCase())) {
    filter.status = status.toLowerCase();
  }

  const properties = await Property.find(filter)
    .populate('owner', 'name email phone')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    properties,
  });
};

// @desc    Get all platform inquiries
// @route   GET /api/admin/inquiries
// @access  Private (admin)
const getAllInquiries = async (_req, res) => {
  const inquiries = await Inquiry.find()
    .populate('property', 'title location price listingType')
    .populate('customer', 'name email phone')
    .populate('owner', 'name email phone')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    inquiries,
  });
};

// @desc    Approve a property listing
// @route   PUT /api/admin/properties/:id/approve
// @access  Private (admin)
const approveProperty = async (req, res) => {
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

  property.status = 'approved';
  property.rejectionReason = '';
  if (typeof req.body?.featured === 'boolean') {
    property.featured = req.body.featured;
  }
  await property.save();

  res.json({
    success: true,
    message: 'Property approved and published.',
    property,
  });
};

// @desc    Reject a property listing
// @route   PUT /api/admin/properties/:id/reject
// @access  Private (admin)
const rejectProperty = async (req, res) => {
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

  property.status = 'rejected';
  property.featured = false;
  property.rejectionReason = String(req.body?.reason || '').trim();
  await property.save();

  res.json({
    success: true,
    message: 'Property listing rejected.',
    property,
  });
};

// @desc    Delete any property listing (Admin moderation)
// @route   DELETE /api/admin/properties/:id
// @access  Private (admin)
const adminDeleteProperty = async (req, res) => {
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

  const imagesToRemove = [...property.images];

  await Promise.all([
    Favourite.deleteMany({ property: property._id }),
    Inquiry.deleteMany({ property: property._id }),
    property.deleteOne(),
  ]);

  removeLocalUploadedFiles(imagesToRemove);

  res.json({
    success: true,
    message: 'Property removed from platform.',
  });
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllProperties,
  getAllInquiries,
  approveProperty,
  rejectProperty,
  adminDeleteProperty,
};
