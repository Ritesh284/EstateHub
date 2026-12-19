const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');
const { isValidObjectId, ALLOWED_INQUIRY_STATUSES } = require('../utils/validators');

// @desc    Submit a property inquiry
// @route   POST /api/inquiries
// @access  Private
const createInquiry = async (req, res) => {
  const { propertyId, message } = req.body;

  if (!isValidObjectId(propertyId)) {
    res.status(400);
    throw new Error('Valid property ID is required.');
  }

  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    res.status(400);
    throw new Error('Please write an inquiry message of at least 10 characters.');
  }

  const property = await Property.findById(propertyId);
  if (!property || property.status !== 'approved') {
    res.status(404);
    throw new Error('Property not found or not available for inquiries.');
  }

  if (property.owner.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot send an inquiry to your own property listing.');
  }

  const inquiry = await Inquiry.create({
    property: property._id,
    customer: req.user._id,
    owner: property.owner,
    message: message.trim(),
    status: 'pending',
  });

  const populated = await Inquiry.findById(inquiry._id)
    .populate('property', 'title location price listingType images')
    .populate('owner', 'name email phone');

  res.status(201).json({
    success: true,
    message: 'Inquiry sent to the property owner successfully.',
    inquiry: populated,
  });
};

// @desc    Get inquiries sent by the signed-in customer
// @route   GET /api/inquiries/my
// @access  Private
const getMyInquiries = async (req, res) => {
  const inquiries = await Inquiry.find({ customer: req.user._id })
    .populate('property', 'title location price listingType propertyType images status')
    .populate('owner', 'name email phone')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    inquiries,
  });
};

// @desc    Get inquiries received for the owner's properties
// @route   GET /api/inquiries/received
// @access  Private (owner, admin)
const getReceivedInquiries = async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { owner: req.user._id };

  const inquiries = await Inquiry.find(filter)
    .populate('property', 'title location price listingType images status')
    .populate('customer', 'name email phone')
    .populate('owner', 'name email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    inquiries,
  });
};

// @desc    Update inquiry status (and optional note) by owner or admin
// @route   PUT /api/inquiries/:id/status
// @access  Private (owner, admin)
const updateInquiryStatus = async (req, res) => {
  const { id } = req.params;
  const { status, ownerNote } = req.body;

  if (!isValidObjectId(id)) {
    res.status(400);
    throw new Error('Invalid inquiry ID.');
  }

  const normalizedStatus = String(status || '').toLowerCase().trim();
  if (!ALLOWED_INQUIRY_STATUSES.includes(normalizedStatus)) {
    res.status(400);
    throw new Error(`Status must be one of: ${ALLOWED_INQUIRY_STATUSES.join(', ')}.`);
  }

  const inquiry = await Inquiry.findById(id);
  if (!inquiry) {
    res.status(404);
    throw new Error('Inquiry not found.');
  }

  const isOwner = inquiry.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error('You are not authorized to update this inquiry.');
  }

  inquiry.status = normalizedStatus;
  if (ownerNote !== undefined) {
    inquiry.ownerNote = String(ownerNote).trim();
  }
  await inquiry.save();

  const updated = await Inquiry.findById(inquiry._id)
    .populate('property', 'title location price listingType images')
    .populate('customer', 'name email phone')
    .populate('owner', 'name email');

  res.json({
    success: true,
    message: `Inquiry marked as ${normalizedStatus}.`,
    inquiry: updated,
  });
};

module.exports = {
  createInquiry,
  getMyInquiries,
  getReceivedInquiries,
  updateInquiryStatus,
};
