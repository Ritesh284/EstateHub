const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: [true, 'Inquiry message is required'],
      trim: true,
      minlength: [10, 'Please write at least 10 characters'],
      maxlength: [1500, 'Message cannot exceed 1500 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'responded', 'closed'],
      default: 'pending',
      index: true,
    },
    ownerNote: {
      type: String,
      trim: true,
      maxlength: [1000, 'Response note cannot exceed 1000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

inquirySchema.index({ owner: 1, createdAt: -1 });
inquirySchema.index({ customer: 1, createdAt: -1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
