import {
  checkIdAvailable,
  deleteNoticeInfo,
  getCounselors,
  getLoginInfo,
  getNoticeInfo,
  getNotices,
  getPhotofiles,
  getUserAuth,
  setCounslerConfirm,
  setNoticeInfo,
  setSignupInfo,
  updateNoticeInfo,
  updateUserInfo,
} from "@/controllers/controller.js";
import { upload } from "@/multer.js";
import type { Router } from "express";
import express from "express";

const router: Router = express.Router();

router.get("/counselors", getCounselors);
router.get("/userAuth", getUserAuth);
router.get("/notices", getNotices);

router.post("/login", getLoginInfo);
router.post(
  "/signup",
  upload.fields([
    { name: "idPhoto", maxCount: 1 },
    { name: "license", maxCount: 1 },
  ]),
  setSignupInfo,
);
router.post("/idavailable", checkIdAvailable);
router.post("/admin/counselor/confirm", setCounslerConfirm);
router.post(
  "/userInfo",
  upload.fields([
    { name: "idPhoto", maxCount: 1 },
    { name: "license", maxCount: 1 },
  ]),
  updateUserInfo,
);
router.post("/photo", getPhotofiles);

router.get("/notice/:no", getNoticeInfo);
router.post("/notice/:no", setNoticeInfo);
router.put("/notice/:no", updateNoticeInfo);
router.delete("/notice/:no", deleteNoticeInfo);

export default router;
