const validateName = (name: unknown): boolean =>
    typeof name === "string" && name.trim().length >= 2 && name.trim().length <= 100;

const validateCreateProfileData = (data: any): boolean => {
    if (!data || typeof data !== "object") {
        return false;
    }
    return validateName(data.name);
};

const validateUpdateProfileData = (data: any): boolean => {
    if (!data || typeof data !== "object") {
        return false;
    }
    if (data.name !== undefined && !validateName(data.name)) {
        return false;
    }
    if (data.isActive !== undefined && typeof data.isActive !== "boolean") {
        return false;
    }
    return true;
};

export { validateCreateProfileData, validateUpdateProfileData };
