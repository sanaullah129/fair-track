const validateName = (name: unknown): boolean =>
    typeof name === "string" && name.trim().length >= 2 && name.trim().length <= 100;

const validateDescription = (description: unknown): boolean =>
    description === undefined ||
    description === null ||
    (typeof description === "string" && description.length <= 500);

const validateCreateCategoryData = (data: any): boolean => {
    if (!data || typeof data !== "object") {
        return false;
    }
    return validateName(data.name) && validateDescription(data.description);
};

const validateUpdateCategoryData = (data: any): boolean => {
    if (!data || typeof data !== "object") {
        return false;
    }
    if (data.name !== undefined && !validateName(data.name)) {
        return false;
    }
    return validateDescription(data.description);
};

export { validateCreateCategoryData, validateUpdateCategoryData };
