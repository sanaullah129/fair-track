import { IProfileModel } from "../../models/IModels";
import ProfileModel from "../../models/Profile.model";
import type { ClientSession } from "mongoose";

class ProfileRepository {
    constructor() {}

    public async createProfile(profileData: Partial<IProfileModel>): Promise<IProfileModel> {
        const newProfile = new ProfileModel(profileData);
        const saved = await newProfile.save();
        return saved.toObject();
    }

    public async findProfilesByUserId(userId: string, fetchActive: boolean | undefined): Promise<IProfileModel[]> {
        const query: any = { userId, deletedAt: null };
        if (fetchActive === true) {
            query.isActive = true;
        } else if (fetchActive === false) {
            query.isActive = false;
        }
        // If fetchActive is undefined, no isActive filter applied (returns all non-deleted)
        const profiles = await ProfileModel.find(query).sort({ createdAt: -1 });

        // Return the default "Self" profile first when present
        profiles.sort((a, b) => {
            const aIsDefault = a.name === "Self" ? -1 : 0;
            const bIsDefault = b.name === "Self" ? -1 : 0;
            if (aIsDefault !== bIsDefault) {
                return aIsDefault - bIsDefault;
            }
            return 0;
        });

        return profiles;
    }

    public async findProfileById(id: string, session?: ClientSession): Promise<IProfileModel | null> {
        const profile = await ProfileModel.findOne({ _id: id, deletedAt: null }).session(session ?? null);
        return profile;
    }

    public async findProfileByUserAndName(
        userId: string,
        name: string,
        session?: ClientSession
    ): Promise<IProfileModel | null> {
        const profile = await ProfileModel.findOne({ userId, name, deletedAt: null }).session(session ?? null);
        return profile;
    }

    public async updateProfile(id: string, updates: Partial<IProfileModel>): Promise<IProfileModel | null> {
        const profile = await ProfileModel.findOneAndUpdate(
            { _id: id, deletedAt: null },
            updates,
            { returnDocument: 'after', runValidators: true }
        );
        return profile;
    }

    public async deleteProfile(id: string, deletedBy: string, session?: ClientSession): Promise<IProfileModel | null> {
        const profile = await ProfileModel.findOneAndUpdate(
            { _id: id, deletedAt: null },
            {
                deletedAt: new Date(),
                deletedBy,
            },
            { returnDocument: 'after', session }
        );
        return profile;
    }
}

export default ProfileRepository;
