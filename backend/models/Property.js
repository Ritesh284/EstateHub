const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Property description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    propertyType: {
      type: String,
      required: [true, 'Property type is required'],
      enum: ['apartment', 'house', 'villa', 'condo', 'townhouse', 'commercial', 'land'],
      lowercase: true,
      index: true,
    },
    listingType: {
      type: String,
      required: [true, 'Listing type is required'],
      enum: ['buy', 'rent'],
      lowercase: true,
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be greater than zero'],
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Location (city/area) is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      index: true,
    },
    address: {
      type: String,
      required: [true, 'Full address is required'],
      trim: true,
      maxlength: [250, 'Address cannot exceed 250 characters'],
    },
    bedrooms: {
      type: Number,
      required: [true, 'Bedrooms count is required'],
      min: [0, 'Bedrooms cannot be negative'],
      max: [50, 'Bedrooms value is unrealistic'],
    },
    bathrooms: {
      type: Number,
      required: [true, 'Bathrooms count is required'],
      min: [0, 'Bathrooms cannot be negative'],
      max: [50, 'Bathrooms value is unrealistic'],
    },
    area: {
      type: Number,
      required: [true, 'Area in sq ft is required'],
      min: [1, 'Area must be greater than zero'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Rejection reason cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.index({ title: 'text', location: 'text', address: 'text', description: 'text' });
propertySchema.index({ status: 1, listingType: 1, propertyType: 1, price: 1 });
propertySchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Property', propertySchema);
