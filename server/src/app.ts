import userRouter from "@/api/route.js";
import cors from "cors";
import type { Application, NextFunction, Request, Response } from "express";
import express from "express";
import fs from "fs";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";

const app: Application = express();

const allowedOrigins = ["http://localhost:3000"];

const checkReferer = (req: Request, res: Response, next: NextFunction) => {
  const userAgent = req.get("User-Agent");
  const referer = req.get("Referer");
  const secFetchMode = req.get("sec-fetch-mode");

  const isAllowedDomain = (url: string) => {
    if (!url || typeof url !== "string") return false;

    try {
      const parsedUrl = new URL(url);
      return allowedOrigins.some((allowedOrigin) => {
        const allowedUrl = new URL(allowedOrigin);
        return parsedUrl.origin === allowedUrl.origin;
      });
    } catch (error) {
      console.warn("Invalid referer URL format:", url);
      return false;
    }
  };

  // Next.js Image Optimizer 요청
  if (userAgent?.includes("Next.js") || userAgent?.includes("undici")) {
    const host = req.get("Host");
    const forwardedHost = req.get("X-Forwarded-Host");

    // 개발환경: localhost 허용
    if (process.env.NODE_ENV === "development" && (host?.includes("localhost") || forwardedHost?.includes("localhost"))) {
      return next();
    }

    // 프로덕션: 명시적으로 허용된 서버에서만
    const actualHost = forwardedHost || host; // X-Forwarded-Host 우선 사용
    if (actualHost && (allowedOrigins.includes(`http://${actualHost}`) || allowedOrigins.includes(`https://${actualHost}`))) {
      return next();
    }

    return res.status(403).json({
      error: "Unauthorized Next.js image request",
      host,
      userAgent: userAgent?.substring(0, 50), // 로그용
    });
  }

  // 직접 브라우저 접근 차단 (주소창에 URL 직접 입력)
  if (secFetchMode === "navigate" && !referer) {
    return res.status(403).json({
      error: "Direct browser access not allowed",
      message: "This API endpoint cannot be accessed directly through browser navigation",
    });
  }

  // 정상적인 웹앱에서의 요청이면 referer가 있어야 함
  if (!referer) {
    return res.status(403).json({
      error: "Missing referer header",
      message: "Request must include Referer header",
    });
  }

  // Referer 검증
  if (!isAllowedDomain(referer)) {
    return res.status(403).json({
      error: "Access denied",
      message: "Request from unauthorized domain",
      referer: referer,
    });
  }

  next();
};

// CORS 설정 (개발용 기본 허용)
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);

// 보안 관련 헤더
app.use(helmet());

// JSON 요청 바디 파싱
app.use(express.json());

// 요청 로깅
if (process.env.NODE_ENV === "production") {
  const accessLogStream = fs.createWriteStream(path.join(__dirname, "access.log"), { flags: "a" });
  app.use(morgan("combined", { stream: accessLogStream }));
} else {
  app.use(morgan("dev"));
}

// -------------------
// 2. 라우터 설정
// -------------------
app.use("/api", checkReferer, userRouter);
app.use("/uploads", checkReferer, helmet.crossOriginResourcePolicy({ policy: "same-site" }), express.static("uploads"));

// -------------------
// 3. 에러 핸들링 미들웨어
// -------------------
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message });
});

export default app;
