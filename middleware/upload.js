const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // ✅ max 5 Mo
  },
  fileFilter: (req, file, cb) => {
    // Optionnel : ne pas accepter tout sauf .xlsx
    const allowed = ['.xlsx'];
    const ext = path.extname(file.originalname);
    if (!allowed.includes(ext.toLowerCase())) {
      return cb(new Error('Seuls les fichiers .xlsx sont autorisés'), false);
    }
    cb(null, true);
  }
});

module.exports = upload;
