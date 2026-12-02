// External Module.
import mongoose, { mongo } from 'mongoose';

// User's personal Information format.
const personalInfoSchema = mongoose.Schema(
  {
    fullName: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    jobTitle: { type: String, trim: true, default: "" },
    linkedin: { type: String, trim: true, default: "" },
    github: { type: String, trim: true, default: "" },
    portfolio: { type: String, trim: true, default: "" },
    avatarUrl: { type: String, default: "" },
    imageKitFileId: { type: String, default: "" },
  },
  {
    _id: false
  }
);

// User's experience information format.
const experienceSchema = new mongoose.Schema({
  company: { type: String, default: "" },
  position: { type: String, default: "" },
  location: { type: String, default: "" },
  startDate: { type: String, default: "" },
  endDate: { type: String, default: "" },
  currentlyWorking: { type: Boolean, default: false },
  description: [{ type: String }],
});

// User's education information format.
const educationSchema = new mongoose.Schema({
  institution: { type: String, default: "" },
  degree: { type: String, default: "" },
  fieldOfStudey: { type: String, default: "" },
  startDate: { type: String, default: "" },
  endDate: { type: String, default: "" },
  grade: { type: String, default: "" },
  description: { type: String, default: "" },
});

// User's project information format.
const projectSchema = new mongoose.Schema({
  name: { type: String, default: "" },
  description: [{ type: String }],
  technologies: [{ type: String }],
  projectUrl: { type: String, default: "" },
  githubUrl: { type: String, default: "" },
});

// User's course completed certification.
const certificationSchema = new mongoose.Schema({
  name: { type: String, default: "" },
  issuer: { type: String, default: "" },
  issueDate: { type: String, default: "" },
  credentialUrl: { type: String, default: "" },
});

// Custom section where user can add their unique section.
const customSectionSchema = new mongoose.Schema({
  title: { type: String, default: "" },
  items: [
    {
      heading: { type: String, default: "" },
      description: { type: String, default: "" },
    },
  ],
});

// User's resume format.
const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxLength: 120,
      default: "Untitled Resume"
    },

    slug: {
      type: String,
      unique: true,
      sparse: true,
    },

    isPublic: {
      type: Boolean,
      default: false,
    },

    templateId: {
      type: String,
      enum: ["classic", "modern", "professional"],
      default: "classic"
    },

    themeColor: {
      type: String,
      default: "#2563eb",
      match: /^#[0-9A-Fa-f]{6}$/,
    },

    personalInfo: {
      type: personalInfoSchema,
      default: () => ({}),
    },

    summary: {
      type: String,
      default: "",
      maxLength: 3000,
    },

    experience: [experienceSchema],
    education: [educationSchema],
    projects: [projectSchema],

    skills: {
      technical: [{ type: String }],
      soft: [{ type: String }],
    },

    certifications: [certificationSchema],
    customSections: [customSectionSchema]
  },
  {
    timestamps: true,
  }
);

// Helpful for retrieving a user's resumes, newest first.
resumeSchema.index({ userId: 1, updatedAt: -1 });

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;