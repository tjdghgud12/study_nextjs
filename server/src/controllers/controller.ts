import { decrypt, encrypt } from "@/crypto.js";
import { prisma } from "@/db.js";
import argon2 from "argon2";
import type { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";

const getLoginInfo = async (req: Request, res: Response, next: NextFunction) => {
  const data = req.body;
  const userInfo = await prisma.tbl_user.findUnique({
    where: {
      user_id: data.id,
    },
  });

  if (!userInfo) return res.status(401).json({ id: data.id, message: "유요하지 않은 ID 또는 비밀번호입니다." });

  const passwordAuth = await argon2.verify(userInfo.user_password, data.password);
  if (!passwordAuth) return res.status(401).json({ id: data.id, message: "유요하지 않은 ID 또는 비밀번호입니다." });

  const userAuth = await prisma.tbl_user_auth.findUnique({
    where: {
      user_id: data.id,
    },
  });

  res.json({
    id: userInfo.user_id,
    name: userInfo.user_name,
    role: userAuth?.auth_role,
    phone: userInfo.user_phone ? decrypt(JSON.parse(userInfo.user_phone)) : null,
    email: userInfo.user_email ? decrypt(JSON.parse(userInfo.user_email)) : null,
  });
};

const setSignupInfo = async (req: Request, res: Response, next: NextFunction) => {
  const data = req.body;
  const userId = data.id;
  const fullUrl = process.env.URL ? new URL(process.env.URL).href : "";

  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const photoUrl = files.idPhoto?.[0]?.path;
  const licenseUrl = files.license?.[0]?.path;

  const setResult = await prisma.tbl_user.create({
    data: {
      user_id: data.id,
      user_password: await argon2.hash(data.password),
      user_name: data.name,
      user_phone: JSON.stringify(encrypt(data.phone)),
      user_email: JSON.stringify(encrypt(data.email)),
      user_photo: photoUrl ? fullUrl.concat(photoUrl) : null,
      user_license: licenseUrl ? fullUrl.concat(licenseUrl) : null,
      create_id: data.id,
      create_date: new Date(),
    },
  });

  const setAuth = await prisma.tbl_user_auth.create({
    data: {
      user_id: data.id,
      auth_role: data.type,
      create_id: data.id,
    },
  });

  res.json({ id: setResult.user_id, name: setResult.user_name, role: setAuth.auth_role });
};

// id 유니크성 검증
const checkIdAvailable = async (req: Request, res: Response) => {
  const result = await prisma.tbl_user.findUnique({
    where: {
      user_id: req.body.id,
    },
  });

  res.json({ id: req.body.id, available: result ? false : true });
};

const getCounselors = async (req: Request, res: Response) => {
  const result = await prisma.tbl_user.findMany({
    select: {
      user_name: true,
      user_email: true,
      user_phone: true,
      user_photo: true,
    },
    where: {
      userAuth: {
        auth_role: "counselor",
      },
    },
  });

  res.json(
    result.map((raw) => ({
      name: raw.user_name,
      phone: raw.user_phone ? decrypt(JSON.parse(raw.user_phone)) : null,
      avatarUrl: raw.user_photo ? raw.user_photo.split(path.sep).join("/") : null,
      email: raw.user_email ? decrypt(JSON.parse(raw.user_email)) : null,
    })),
  );
};

const getUserAuth = async (req: Request, res: Response): Promise<void> => {
  const datas = await prisma.tbl_user_auth.findMany({
    select: {
      user_id: true,
      auth_role: true,
      user_confirm_yn: true,
    },
  });
  res.json(
    datas.map((raw) => ({
      id: raw.user_id,
      role: raw.auth_role,
      confirm: raw.user_confirm_yn === "Y" ? true : false,
    })),
  );
};

const setCounslerConfirm = async (req: Request, res: Response): Promise<void> => {
  const data = req.body;
  try {
    const dbRes = await prisma.tbl_user_auth.update({
      where: { user_id: data.userId },
      data: { user_confirm_yn: data.confirm ? "Y" : "N" },
    });

    res.json({ id: dbRes.user_id, role: dbRes.auth_role, confirm: dbRes.user_confirm_yn === "Y" ? true : false });
  } catch (err) {
    res.status(401).json({ id: data.id, message: "DB저장에 실패했습니다.", info: err });
  }
};

const updateUserInfo = async (req: Request, res: Response, next: NextFunction) => {
  const data = req.body;
  if (data.userAuth) {
    const fullUrl = process.env.URL ? new URL(process.env.URL).href : "";

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const photoUrl = files.idPhoto?.[0]?.path;
    const licenseUrl = files.license?.[0]?.path;

    const setResult = await prisma.tbl_user.update({
      data: {
        user_password: await argon2.hash(data.password),
        user_name: data.name,
        user_phone: JSON.stringify(encrypt(data.phone)),
        user_email: JSON.stringify(encrypt(data.email)),
        user_photo: photoUrl ? fullUrl.concat(photoUrl) : null,
        user_license: licenseUrl ? fullUrl.concat(licenseUrl) : null,
        create_id: data.id,
        create_date: new Date(),
      },
      where: {
        user_id: data.id,
      },
    });

    res.json({ id: setResult.user_id, name: setResult.user_name });
  } else {
    const userInfo = await prisma.tbl_user.findUnique({
      where: {
        user_id: data.id,
      },
    });

    if (!userInfo) return res.status(401).json({ id: data.id, message: "유요하지 않은 ID 또는 비밀번호입니다." });

    const passwordAuth = await argon2.verify(userInfo.user_password, data.password);
    if (!passwordAuth) return res.status(401).json({ id: data.id, message: "유요하지 않은 ID 또는 비밀번호입니다." });

    const userAuth = await prisma.tbl_user_auth.findUnique({
      where: {
        user_id: data.id,
      },
    });

    res.json({
      id: userInfo.user_id,
      name: userInfo.user_name,
      role: userAuth?.auth_role,
      phone: userInfo.user_phone ? decrypt(JSON.parse(userInfo.user_phone)) : null,
      email: userInfo.user_email ? decrypt(JSON.parse(userInfo.user_email)) : null,
      photo: userInfo.user_photo,
      license: userInfo.user_license,
    });
  }
};

const getPhotofiles = async (req: Request, res: Response, next: NextFunction) => {
  const url = req.body.url;
  const filePath = url
    .replace(/^https?:\/\/[^\/]+/, "")
    .replace(/\\/g, "/")
    .substring(1);
  if (filePath) {
    try {
      const fullPath = path.join(process.cwd(), filePath);
      if (!fs.existsSync(fullPath)) {
        return res.status(404).json({ info: "file not found" });
      }
      res.sendFile(fullPath);
    } catch (err) {
      res.status(500).json({ info: err });
    }
  } else res.status(404);
};

const getNotices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const notices = await prisma.tbl_board.findMany({
      select: {
        No: true,
        title: true,
        create_date: true,
        create_id: true,
      },
      where: { delete_date: null },
    });

    res.json(notices.map((n) => ({ no: n.No, title: n.title, createId: n.create_id, createDate: n.create_date })));
  } catch (err) {
    res.status(500).json({ info: err });
  }
};

const getNoticeInfo = async (req: Request, res: Response, next: NextFunction) => {
  const no = req.params.no;

  try {
    const notice = await prisma.tbl_board.findUnique({
      select: {
        No: true,
        title: true,
        content: true,
        create_id: true,
        create_date: true,
        update_id: true,
        update_date: true,
        delete_date: true,
      },
      where: {
        No: Number(no),
        delete_date: null,
      },
    });

    if (notice === null) res.status(404);

    res.json(
      notice
        ? {
            no: notice.No,
            title: notice.title,
            content: notice.content,
            createId: notice.create_id,
            createDate: notice.create_date,
            updateId: notice.update_id,
            updateDate: notice.update_date,
            deleteDate: notice.delete_date,
          }
        : null,
    );
  } catch (err) {
    res.status(500).json({ info: err });
  }
};

const setNoticeInfo = async (req: Request, res: Response, next: NextFunction) => {
  const { title, content, createId } = req.body;

  try {
    const notice = await prisma.tbl_board.create({
      data: {
        title: title,
        content: content,
        create_id: createId,
      },
    });

    res.json(
      notice
        ? {
            no: notice.No,
            title: notice.title,
            content: notice.content,
            createId: notice.create_id,
            createDate: notice.create_date,
            updateId: notice.update_id,
            updateDate: notice.update_date,
            deleteDate: notice.delete_date,
          }
        : null,
    );
  } catch (err) {
    res.status(500).json({ message: "공지사항 저장에 실패했습니다.", info: err });
  }
};

const updateNoticeInfo = async (req: Request, res: Response, next: NextFunction) => {
  const { no, title, content, createId } = req.body;

  try {
    const notice = await prisma.tbl_board.update({
      data: {
        title: title,
        content: content,
        update_id: createId,
        update_date: new Date(),
      },
      where: {
        No: no,
      },
    });

    res.json(
      notice
        ? {
            no: notice.No,
            title: notice.title,
            content: notice.content,
            createId: notice.create_id,
            createDate: notice.create_date,
            updateId: notice.update_id,
            updateDate: notice.update_date,
            deleteDate: notice.delete_date,
          }
        : null,
    );
  } catch (err) {
    res.status(500).json({ message: "공지사항 저장에 실패했습니다.", info: err });
  }
};

const deleteNoticeInfo = async (req: Request, res: Response, next: NextFunction) => {
  const no = req.params.no;

  try {
    const notice = await prisma.tbl_board.update({
      data: {
        delete_date: new Date(),
      },
      where: {
        No: Number(no),
      },
    });

    res.json(
      notice
        ? {
            no: notice.No,
            title: notice.title,
            content: notice.content,
            createId: notice.create_id,
            createDate: notice.create_date,
            updateId: notice.update_id,
            updateDate: notice.update_date,
            deleteDate: notice.delete_date,
          }
        : null,
    );
  } catch (err) {
    res.status(500).json({ message: "공지사항 삭제에 실패했습니다.", info: err });
  }
};

export {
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
};
