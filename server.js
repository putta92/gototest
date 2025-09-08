const express = require('express');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Enable CORS for React Native app
app.use(cors());

// Serve static files from public folder
app.use(express.static('public'));

// Serve PDFs from the pdf folder
app.use('/pdf', express.static(path.join(__dirname, 'public', 'pdf')));

// Serve videos from the videos folder
app.use('/videos', express.static(path.join(__dirname, 'public', 'videos')));

// Configure multer for file uploads
const pdfStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'public', 'pdf');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const originalName = file.originalname;
    const extension = path.extname(originalName);
    const nameWithoutExt = path.basename(originalName, extension);
    const filename = `${timestamp}_${nameWithoutExt}${extension}`;
    cb(null, filename);
  }
});

const videoStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'public', 'videos');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const originalName = file.originalname;
    const extension = path.extname(originalName);
    const nameWithoutExt = path.basename(originalName, extension);
    const filename = `${timestamp}_${nameWithoutExt}${extension}`;
    cb(null, filename);
  }
});

const pdfUpload = multer({
  storage: pdfStorage,
  fileFilter: function (req, file, cb) {
    // Only allow PDF files
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

const videoUpload = multer({
  storage: videoStorage,
  fileFilter: function (req, file, cb) {
    // Only allow video files
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit
  }
});

// Upload endpoint for PDFs
app.post('/upload-pdf', pdfUpload.single('pdf'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      path: `/pdf/${req.file.filename}`,
      uploadedAt: new Date().toISOString()
    };

    console.log('PDF uploaded successfully:', fileInfo);
    res.json({
      success: true,
      message: 'PDF uploaded successfully',
      file: fileInfo
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload PDF' });
  }
});

// Upload endpoint for videos
app.post('/upload-video', videoUpload.single('video'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file uploaded' });
    }

    const fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      path: `/videos/${req.file.filename}`,
      uploadedAt: new Date().toISOString()
    };

    console.log('Video uploaded successfully:', fileInfo);
    res.json({
      success: true,
      message: 'Video uploaded successfully',
      file: fileInfo
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload video' });
  }
});

// Get list of available PDFs
app.get('/pdfs', (req, res) => {
  try {
    const pdfDir = path.join(__dirname, 'public', 'pdf');
    
    if (!fs.existsSync(pdfDir)) {
      return res.json({ pdfs: [] });
    }

    const files = fs.readdirSync(pdfDir);
    const pdfs = files
      .filter(file => file.toLowerCase().endsWith('.pdf'))
      .map(file => {
        const filePath = path.join(pdfDir, file);
        const stats = fs.statSync(filePath);
        return {
          filename: file,
          path: `/pdf/${file}`,
          size: stats.size,
          uploadedAt: stats.mtime.toISOString()
        };
      });

    res.json({ pdfs });
  } catch (error) {
    console.error('Error listing PDFs:', error);
    res.status(500).json({ error: 'Failed to list PDFs' });
  }
});

// Get list of available videos
app.get('/videos', (req, res) => {
  try {
    const videoDir = path.join(__dirname, 'public', 'videos');
    
    if (!fs.existsSync(videoDir)) {
      return res.json({ videos: [] });
    }

    const files = fs.readdirSync(videoDir);
    const videos = files
      .filter(file => file.match(/\.(mp4|avi|mov|wmv|flv|webm|mkv)$/i))
      .map(file => {
        const filePath = path.join(videoDir, file);
        const stats = fs.statSync(filePath);
        return {
          filename: file,
          path: `/videos/${file}`,
          size: stats.size,
          uploadedAt: stats.mtime.toISOString()
        };
      });

    res.json({ videos });
  } catch (error) {
    console.error('Error listing videos:', error);
    res.status(500).json({ error: 'Failed to list videos' });
  }
});

// Delete a PDF file
app.delete('/pdf/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, 'public', 'pdf', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log('PDF deleted:', filename);
      res.json({ success: true, message: 'PDF deleted successfully' });
    } else {
      res.status(404).json({ error: 'PDF file not found' });
    }
  } catch (error) {
    console.error('Error deleting PDF:', error);
    res.status(500).json({ error: 'Failed to delete PDF' });
  }
});

// Delete a video file
app.delete('/videos/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, 'public', 'videos', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log('Video deleted:', filename);
      res.json({ success: true, message: 'Video deleted successfully' });
    } else {
      res.status(404).json({ error: 'Video file not found' });
    }
  } catch (error) {
    console.error('Error deleting video:', error);
    res.status(500).json({ error: 'Failed to delete video' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`File Server running on port ${PORT}`);
  console.log(`PDF folder: ${path.join(__dirname, 'public', 'pdf')}`);
  console.log(`Video folder: ${path.join(__dirname, 'public', 'videos')}`);
  console.log(`Access PDFs at: http://localhost:${PORT}/pdf/`);
  console.log(`Access videos at: http://localhost:${PORT}/videos/`);
});

module.exports = app;
