import { Request, Response } from "express";
import ProfileController, { DEFAULT_PROFILE_NAME } from "../../controllers/Profiles/Profile.controller";
import logger from "../../configs/loggerConfig";
import { validateCreateProfileData, validateUpdateProfileData } from "./validations";
import { IProfileModel } from "../../models/IModels";
import {
    ensureSameUser,
    isOwnedBy,
    requireObjectIdParam,
    requireUserId,
} from "../../helpers/ownership";

class ProfileMiddleware {
    private profileController = new ProfileController();

    private sendError(res: Response, error: any, context: string): void {
        logger.error({ error: error.message }, `Error in ${context} middleware`);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }

    /** Loads a profile by id param and checks it belongs to the caller; sends 400/404 otherwise. */
    private async loadOwnedProfile(req: Request, res: Response, userId: string): Promise<IProfileModel | null> {
        const id = requireObjectIdParam(res, req.params.id, "profile ID");
        if (!id) return null;

        const profile = await this.profileController.getProfileById(id);
        if (!isOwnedBy(profile, userId)) {
            logger.warn({ profileId: id, userId }, "Profile not found");
            res.status(404).json({ message: "Profile not found" });
            return null;
        }
        return profile;
    }

    public async createProfile(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Create profile request received");
            const userId = requireUserId(req, res);
            if (!userId) return;

            if (!validateCreateProfileData(req.body)) {
                logger.warn({ userId }, "Invalid profile data");
                res.status(400).json({ message: "Invalid profile data" });
                return;
            }

            const name = (req.body.name as string).trim();

            // Check for duplicate profile name per user (this also blocks a second "Self").
            const existingProfile = await this.profileController.getProfileByUserAndName(userId, name);
            if (existingProfile) {
                logger.warn({ name, userId }, "Profile already exists for this user");
                res.status(409).json({ message: "Profile name already exists" });
                return;
            }

            const newProfile = await this.profileController.createProfile({
                name,
                userId,
                createdBy: userId,
                updatedBy: userId,
            });

            logger.info({ profileId: (newProfile as any)._id }, "Profile created successfully");
            res.status(201).json({
                message: "Profile created successfully",
                profile: newProfile,
            });
        } catch (error: any) {
            this.sendError(res, error, "create profile");
        }
    }

    public async getProfilesByUser(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get profiles by user request received");
            const { userId, fetchActive } = req.params;
            if (!ensureSameUser(req, res, userId)) return;

            // Convert string "true"/"false" to boolean
            const isActiveBoolean = fetchActive === "true" ? true : fetchActive === "false" ? false : undefined;
            const profiles = await this.profileController.getProfilesByUser(userId as string, isActiveBoolean);

            logger.info({ userId }, "Profiles fetched successfully");
            res.status(200).json({
                message: "Profiles fetched successfully",
                profiles,
            });
        } catch (error: any) {
            this.sendError(res, error, "get profiles");
        }
    }

    public async getProfile(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get profile request received");
            const userId = requireUserId(req, res);
            if (!userId) return;

            const profile = await this.loadOwnedProfile(req, res, userId);
            if (!profile) return;

            res.status(200).json({
                message: "Profile fetched successfully",
                profile,
            });
        } catch (error: any) {
            this.sendError(res, error, "get profile");
        }
    }

    public async updateProfile(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Update profile request received");
            const userId = requireUserId(req, res);
            if (!userId) return;

            if (!validateUpdateProfileData(req.body)) {
                logger.warn({ profileId: req.params.id }, "Invalid update data");
                res.status(400).json({ message: "Invalid profile data" });
                return;
            }

            const existingProfile = await this.loadOwnedProfile(req, res, userId);
            if (!existingProfile) return;
            const id = String((existingProfile as any)._id);
            const isDefaultProfile = existingProfile.name === DEFAULT_PROFILE_NAME;

            const { name, isActive } = req.body as Partial<IProfileModel>;
            const updatedData: Partial<IProfileModel> = { updatedBy: userId };

            if (name !== undefined && name.trim() !== existingProfile.name) {
                const trimmedName = name.trim();
                // The default profile is found by name when other profiles are deleted,
                // so it must keep its name and no other profile may take it.
                if (isDefaultProfile) {
                    res.status(400).json({ message: "The default profile cannot be renamed" });
                    return;
                }
                const clash = await this.profileController.getProfileByUserAndName(userId, trimmedName);
                if (clash) {
                    res.status(409).json({ message: "Profile name already exists" });
                    return;
                }
                updatedData.name = trimmedName;
            }

            if (isActive !== undefined) {
                if (isDefaultProfile && isActive === false) {
                    res.status(400).json({ message: "The default profile cannot be deactivated" });
                    return;
                }
                updatedData.isActive = isActive;
            }

            const updatedProfile = await this.profileController.updateProfile(id, updatedData);

            logger.info({ profileId: id }, "Profile updated successfully");
            res.status(200).json({
                message: "Profile updated successfully",
                profile: updatedProfile,
            });
        } catch (error: any) {
            this.sendError(res, error, "update profile");
        }
    }

    public async deleteProfile(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Delete profile request received");
            const userId = requireUserId(req, res);
            if (!userId) return;

            const existingProfile = await this.loadOwnedProfile(req, res, userId);
            if (!existingProfile) return;
            const id = String((existingProfile as any)._id);

            await this.profileController.deleteProfile(id, userId);

            logger.info({ profileId: id }, "Profile deleted successfully");
            res.status(200).json({
                message: "Profile deleted successfully",
            });
        } catch (error: any) {
            if (error.message === "Cannot delete the default 'Self' profile") {
                logger.warn({ profileId: req.params.id }, error.message);
                res.status(400).json({ message: error.message });
                return;
            }
            this.sendError(res, error, "delete profile");
        }
    }
}

export default ProfileMiddleware;
