import bcrypt from "bcryptjs";
import envConfig from "../configs/envConfig";

export const encryptPassword = async (password: string): Promise<string> => {
    return await bcrypt.hash(password, envConfig.bcryptRounds);
};

export const comparePasswords = async (plainPassword: string, hashedPassword: string): Promise<boolean> => {
    return await bcrypt.compare(plainPassword, hashedPassword);
};
