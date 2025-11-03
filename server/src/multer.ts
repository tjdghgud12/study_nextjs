import type { Request } from "express";
import fs from "fs";
import type { FileFilterCallback } from "multer";
import multer from "multer";
import path from "path";

const uploadsPath = path.resolve("..", "uploads");

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    const userId = req.body.id || req.params.id || "default";
    const userImageFolderPath = path.join("uploads", userId);

    if (!fs.existsSync(userImageFolderPath)) {
      fs.mkdirSync(userImageFolderPath, { recursive: true });
    }

    cb(null, userImageFolderPath);
  },
  filename: (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const ext = path.extname(file.originalname);
    const fileName = `${file.fieldname}${ext}`;
    cb(null, fileName);
  },
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("지원하지 않는 파일 형식입니다."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 최대 5MB
});

export { upload };
