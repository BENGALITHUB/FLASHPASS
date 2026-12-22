import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    feedbackId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    orderId: {
      type: String,
      trim: true,
      uppercase: true,
      index: true,
      default: ''
    },
    eventId: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
      default: ''
    },
    eventName: {
      type: String,
      trim: true,
      default: ''
    },
    holderName: {
      type: String,
      trim: true,
      default: 'Guest'
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    tags: {
      type: [String],
      default: []
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    source: {
      type: String,
      trim: true,
      default: 'pass_popup'
    }
  },
  { timestamps: true }
);

feedbackSchema.index({ createdAt: -1 });

export default mongoose.model('Feedback', feedbackSchema);
