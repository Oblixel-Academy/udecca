const mongoose = require('mongoose');

const libraryBookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, default: 'obliXel Faculty' },
  category: { type: String, default: 'General' },
  description: { type: String, default: '' },
  price: { type: Number, default: 0, min: 0 },
  requiredCourseId: { type: String, default: null }, // If set, enrolled students get it free
  coverImage: { type: String, default: '' }, // URL (legacy)
  thumbnail: { type: String, default: '' },  // URL (legacy)
  pdfUrl: { type: String, default: '' },     // URL (legacy)
  thumbnailFileId: { type: String, default: null },  // GridFS file ID
  resourceFileId: { type: String, default: null },   // GridFS file ID
  fileType: { type: String, default: 'book', enum: ['book', 'template', 'legal', 'pdf'] },
  fileSize: { type: String, default: '' },   // e.g. "2.4 MB" — auto-detected on upload
  downloadCount: { type: Number, default: 0 },
  salesCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  hidden: { type: Boolean, default: false },
  pinned: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LibraryBook', libraryBookSchema);
