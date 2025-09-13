import { Router, type Request, type Response } from "express";
import multer from "multer";
import mongoose from "mongoose";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow various file types for verification
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/bmp',
      'image/tiff',
      'image/webp',
      'image/heic'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} not supported`));
    }
  }
});

const router = Router();

router.post("/resume", upload.single("file"), async (req: Request, res: Response) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "Missing file" });
    
    const db = mongoose.connection.db;
    if (!db) return res.status(500).json({ error: "Database not connected" });
    
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: "uploads" });
    const filename = `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
    
    const uploadStream = bucket.openUploadStream(filename, { 
      contentType: file.mimetype,
      metadata: {
        originalName: file.originalname,
        uploadDate: new Date(),
        fileSize: file.size,
        purpose: 'verification'
      }
    });
    
    uploadStream.end(file.buffer);
    
    uploadStream.on("error", (err) => {
      console.error("GridFS upload error:", err);
      return res.status(500).json({ error: "Upload failed" });
    });
    
    uploadStream.on("finish", () => {
      return res.status(201).json({ 
        success: true,
        id: uploadStream.id, 
        filename,
        message: "File uploaded successfully"
      });
    });
  } catch (e: any) {
    console.error("Upload error:", e);
    res.status(500).json({ error: e.message });
  }
});

// Certificate upload endpoint
router.post("/certificate", upload.single("file"), async (req: Request, res: Response) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "Missing file" });
    
    const db = mongoose.connection.db;
    if (!db) return res.status(500).json({ error: "Database not connected" });
    
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: "uploads" });
    const filename = `cert-${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
    
    const uploadStream = bucket.openUploadStream(filename, { 
      contentType: file.mimetype,
      metadata: {
        originalName: file.originalname,
        uploadDate: new Date(),
        fileSize: file.size,
        purpose: 'certificate-verification'
      }
    });
    
    uploadStream.end(file.buffer);
    
    uploadStream.on("error", (err) => {
      console.error("GridFS upload error:", err);
      return res.status(500).json({ error: "Upload failed" });
    });
    
    uploadStream.on("finish", () => {
      return res.status(201).json({ 
        success: true,
        id: uploadStream.id, 
        filename,
        message: "Certificate uploaded successfully"
      });
    });
  } catch (e: any) {
    console.error("Certificate upload error:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
