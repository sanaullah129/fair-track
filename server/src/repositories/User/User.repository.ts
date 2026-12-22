import { IUserModel } from "../../models/IModels";
import UserModel from "../../models/User.model";
import { encryptPassword } from "../../helpers/encryptions";

class UserRepository {
    constructor() {}

    public async findUserByUsernameOrEmail(
        username: string,
        email: string
    ): Promise<IUserModel | null> {
        const user = await UserModel.findOne({
            $or: [{ username }, { email }],
        });
        return user;
    }

    public async findUserByUsernameOrEmailWithPassword(
        usernameOrEmail: string
    ): Promise<(IUserModel & { password: string }) | null> {
        const user = await UserModel.findOne({
            // Emails are stored lowercased by the schema.
            $or: [{ username: usernameOrEmail }, { email: usernameOrEmail.toLowerCase() }],
        }).select('+password');
        return user;
    }

    public async createUser(
        userData: Partial<IUserModel>
    ): Promise<IUserModel> {
        const hashedPassword = await encryptPassword(userData.password!);
        const newUser = new UserModel({
            ...userData,
            password: hashedPassword,
        });
        const savedUser = await newUser.save();
        return savedUser.toObject();
    }
}

export default UserRepository;