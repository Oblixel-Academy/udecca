const mongoose = require('mongoose');

const libraryBookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, default: 'Oblixel Faculty' },
  category: { type: String, default: 'General' },
  description: { type: String, default: '' },
  price: { type: Number, default: 0, min: 0 },
  requiredCourseId: { type: String, default: null },
  
  coverImage: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  thumbnailFileId: { type: String, default: null },
  
  pdfUrl: { type: String, default: '' },
  resourceFileId: { type: String, default: null },
  
  resourceFiles: [{
    fileId: { type: String, required: true },
    filename: { type: String, required: true },
    size: { type: String, default: '' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  fileType: { type: String, default: 'book', enum: ['book', 'template', 'legal', 'pdf'] },
  fileSize: { type: String, default: '' },
  totalFiles: { type: Number, default: 0 },
  totalSize: { type: String, default: '' },
  
  order: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  hidden: { type: Boolean, default: false },
  pinned: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  
  downloadCount: { type: Number, default: 0 },
  salesCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LibraryBook', libraryBookSchema);