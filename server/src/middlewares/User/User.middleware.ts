import { Request, Response, CookieOptions } from "express";
import { UserType } from "../../models/IModels";
import UserController from "../../controllers/User/User.controller";
import logger from "../../configs/loggerConfig";
import { validateSignUpData, validateLoginData } from "./validations";
import { decodeToken } from "../../helpers/jwt";
import { isDuplicateKeyError } from "../../helpers/ownership";

const userController = new UserController();

const baseCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
};

class UserMiddleware {

    public async signUp(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Sign-up request received");

            if (!validateSignUpData(req.body)) {
                logger.warn("Invalid sign-up data");
                res.status(400).json({ message: "Invalid sign-up data" });
                return;
            }

            // Normalise the same way the schema does (trim + lowercase email) so the
            // existence check matches what is stored.
            const username = (req.body.username as string).trim();
            const email = (req.body.email as string).trim().toLowerCase();
            const password = req.body.password as string;

            const isUserExists = await userController.getUser(username, email);
            if (isUserExists) {
                logger.warn({ username, email }, "User already exists");
                res.status(409).json({ message: "User already exists" });
                return;
            }

            // Never trust a client-supplied role: self sign-up always creates a normal user.
            const newUser = await userController.signUpUser({
                username,
                email,
                password,
                type: UserType.USER,
            });

            logger.info({ userId: (newUser as any)._id }, "User signed up successfully");
            res.status(201).json({
                message: "User signed up successfully",
                user: newUser,
            });
        } catch (error: any) {
            if (isDuplicateKeyError(error)) {
                res.status(409).json({ message: "User already exists" });
                return;
            }
            logger.error(
                { error: error.message },
                "Error in sign-up middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }

    public async login(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Login request received");
            const { usernameOrEmail, password, rememberMe } = req.body as {
                usernameOrEmail: string;
                password: string;
                rememberMe?: boolean;
            };

            if (!validateLoginData(req.body)) {
                logger.warn({ usernameOrEmail }, "Invalid login data");
                res.status(400).json({ message: "Invalid login data" });
                return;
            }

            const result = await userController.loginUser(usernameOrEmail.trim(), password, rememberMe);

            logger.info({ userId: (result.user as any)._id }, "User logged in successfully");

            // Keep the cookie lifetime in step with the token's own expiry.
            const exp = decodeToken(result.token) as { exp?: number } | null;
            const maxAge = exp?.exp ? Math.max(0, exp.exp * 1000 - Date.now()) : undefined;
            res.cookie("token", result.token, { ...baseCookieOptions, maxAge });

            res.status(200).json({
                message: "Login successful",
                user: result.user,
                token: result.token,
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in login middleware"
            );

            if (error.message === "Invalid credentials") {
                res.status(401).json({
                    message: "Invalid credentials",
                });
            } else {
                res.status(500).json({
                    message: "Internal server error",
                    error: error.message,
                });
            }
        }
    }

    public async logout(
        req: Request,
        res: Response,
    ): Promise<void> {
        // The token cookie is httpOnly, so only the server can remove it.
        res.clearCookie("token", baseCookieOptions);
        res.status(200).json({ message: "Logged out" });
    }
}

export default UserMiddleware;
