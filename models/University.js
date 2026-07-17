// backend/models/University.js
import mongoose from "mongoose";

const isOptionalHttpUrl = (value) => {
  if (value === undefined || value === null || value === "") {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const optionalHttpUrlValidator = {
  validator: isOptionalHttpUrl,
  message: ({ path }) => `${path} must be a valid HTTP or HTTPS URL`,
};

// Schema for a single admission cycle (e.g. "Fall 2025", "Spring", "MBBS Special")
const admissionCycleSchema = new mongoose.Schema(
  {
    // e.g. "Fall 2025", "Spring", "MBBS", etc.
    name: { type: String },

    // When applications open for this cycle
    applicationOpenDate: { type: Date },

    // Last date to apply for this cycle
    applicationDeadline: { type: Date },

    // Any extra info like "NTS required", "via HEC portal", etc.
    notes: { type: String },
  },
  {
    _id: false, // we don't really need individual IDs for each cycle
  }
);

const universitySchema = new mongoose.Schema({
  // =====================
  // Basic info
  // =====================
  name: {
    type: String,
    required: [true, "University name is required"],
    trim: true,
    minlength: [2, "University name must be at least 2 characters long"],
    maxlength: [200, "University name must be 200 characters or fewer"],
  },
  location: {
    type: String,
    required: [true, "University location is required"],
    trim: true,
    minlength: [2, "University location must be at least 2 characters long"],
    maxlength: [500, "University location must be 500 characters or fewer"],
  }, // e.g. "Main Campus, Lahore"
  city: { type: String }, // used in frontend filters / cards
  province: { type: String },
  ranking: {
    type: Number,
    min: [1, "Ranking must be a positive number"],
  },

  // =====================
  // Academic offerings
  // =====================
  // e.g. ["BSCS", "BBA", "MBBS"]
  programs: [String],

  // =====================
  // Web presence
  // =====================
  website: {
    type: String,
    trim: true,
    validate: optionalHttpUrlValidator,
  },

  // =====================
  // Description / overview
  // =====================
  description: { type: String },

  // =====================
  // 💸 Fee info (all optional)
  // =====================
  // These are meant to be APPROX yearly tuition ranges
  // (for typical undergraduate programmes, not exact for every degree)
  tuitionFeeMin: {
    type: Number,
    min: [0, "Minimum tuition fee cannot be negative"],
  }, // e.g. 150000
  tuitionFeeMax: {
    type: Number,
    min: [0, "Maximum tuition fee cannot be negative"],
  }, // e.g. 350000
  tuitionFeeCurrency: { type: String, default: "PKR" },
  tuitionFeeNote: {
    type: String, // e.g. "Approx. range, varies by programme; excludes hostel."
  },

  // =====================
  // 📅 Admission timeline
  // =====================
  // For multiple intakes (Fall, Spring, MBBS special cycle, etc.)
  admissionCycles: [admissionCycleSchema],

  // Generic notes shown in details page, like:
  // "Admissions usually open in June; entry test required."
  admissionNotes: { type: String },

  // =====================
  // 🖼️ Images / branding
  // =====================
  // Small logo (square-ish) – good for cards / navbar
  logoUrl: {
    type: String,
    trim: true,
    validate: optionalHttpUrlValidator,
  },

  // Big hero / banner image for the detail page
  heroImageUrl: {
    type: String,
    trim: true,
    validate: optionalHttpUrlValidator,
  },

  // Extra campus / lab / hostel shots if you want a gallery later
  galleryImages: [
    {
      type: String,
      trim: true,
      validate: optionalHttpUrlValidator,
    },
  ],
}, { timestamps: true });

// Support the public default/guidance ranking sort and alphabetical admin list.
// MongoDB can scan each ascending index in reverse for descending sorts.
universitySchema.index({ ranking: 1 }, { name: "university_ranking_asc" });
universitySchema.index({ name: 1 }, { name: "university_name_asc" });

// Model
const University = mongoose.model("University", universitySchema);
export default University;
