import { Request, Response, Router } from "express";
import bycrpt from "bcrypt";
import jwt from "jsonwebtoken";
import { validate } from "@salemticket/common";
import { loginSchema, signupSchema } from "./auth.schema";
import { errorResponse, successResponse } from "@salemticket/common";
import { UnauthenticatedError } from "@salemticket/common";
import { CurrentUser } from "@salemticket/common";
import { RequireAuth } from "@salemticket/common";
import { db } from "../lib/prisma";
import { User } from "../generated/prisma/client";
import { appConfig } from "../config/app_config";
import transporter from "../utils/nodemail";

const router = Router();

router.get(
  "/currentuser",
  CurrentUser,
  RequireAuth,
  async (req: Request, res: Response) => {
    return successResponse(req, res, `User fetched successfully`, {
      currentUser: req.currentUser || null,
    });
  },
);

router.get("/currentuser/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const users = await db.user.findMany();
  if (!users || users.length === 0) {
    return errorResponse(req, res, "error.auth", "User not found", 404);
  }
  const user = users.find((user: User) => {
    return user.id === id;
  });
  return successResponse(req, res, "User fetched successfully", user);
});

router.post(
  "/signup",
  validate(signupSchema),
  async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
      const users = await db.user.findMany();

      if (users.find((user: User) => user.email === email)) {
        throw new UnauthenticatedError("error.auth", "User already exists");
      }

      const hashedPassword = bycrpt.hashSync(password, 10);

      const user = await db.user.create({
        data: {
          email,
          password: hashedPassword,
        },
      });

      const { password: _, ...rest } = user;

      const jwtData = jwt.sign(
        {
          id: rest.id,
          email: rest.email,
        },
        appConfig.JWT_SECRET!,
        {
          expiresIn: "1d",
        },
      );

      req.session = { jwt: jwtData };
      res.cookie("coookie-token", jwtData, {
        httpOnly: true,
        secure: appConfig.APP_ENV === "production",
        sameSite: appConfig.APP_ENV === "production" ? "none" : "strict",
        maxAge: 1 * 24 * 60 * 60 * 1000,
      });

      const mailOptions = {
        from: appConfig.SENDER_EMAIL,
        to: email,
        subject: "Wellcom to tonytor ticketing",
        text: `Wellcome to tonytor website, your account has been created with email ${email}`,
      };

      await transporter.sendMail(mailOptions);

      return successResponse(req, res, "User created successfully", { email });
    } catch (error) {
      return errorResponse(
        req,
        res,
        "error.auth",
        "Internal Server Error",
        500,
      );
    }
  },
);

router.post(
  "/login",
  validate(loginSchema),
  async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const existingUser = await db.user.findUnique({
        where: { email },
      });

      if (!existingUser) {
        throw new UnauthenticatedError("error.invalidCredentials", "AuthRoute");
      }

      const ok = await bycrpt.compare(password, existingUser.password);

      if (!ok) {
        throw new UnauthenticatedError("error.invalidCredentials", "AuthRoute");
      }
      const { password: _, ...rest } = existingUser;

      const jwtData = jwt.sign(
        {
          id: rest.id,
          email: rest.email,
        },
        appConfig.JWT_SECRET!,
        {
          expiresIn: "1d",
        },
      );

      req.session = { jwt: jwtData };
      res.cookie("coookie-token", jwtData, {
        httpOnly: true,
        secure: appConfig.APP_ENV === "production",
        sameSite: appConfig.APP_ENV === "production" ? "none" : "strict",
        maxAge: 1 * 24 * 60 * 60 * 1000,
      });
      return successResponse(req, res, "User logged in successfully", { rest });
    } catch (error) {
      return errorResponse(
        req,
        res,
        "error.auth",
        `Internal Server Error ${error}`,
        500,
      );
    }
  },
);

router.post("/signout", (req: Request, res: Response) => {
  req.session = undefined;
  res.send({});
});

export { router as authRouter };
