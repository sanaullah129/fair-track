const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateSignUpData = (data: any): boolean => {
    if (!data || typeof data !== "object") {
        return false;
    }

    const { username, email, password } = data;

    // Reject non-strings outright: objects like { "$gt": "" } would otherwise reach Mongo queries.
    if (typeof username !== "string" || typeof email !== "string" || typeof password !== "string") {
        return false;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        return false;
    }

    if (password.length < 6) {
        return false;
    }

    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
        return false;
    }

    return true;
};

const validateLoginData = (data: any): boolean => {
    if (!data || typeof data !== "object") {
        return false;
    }

    if (typeof data.usernameOrEmail !== "string" || data.usernameOrEmail.trim().length === 0) {
        return false;
    }

    if (typeof data.password !== "string" || data.password.length < 6) {
        return false;
    }

    if (data.rememberMe !== undefined && typeof data.rememberMe !== "boolean") {
        return false;
    }

    return true;
};

export { validateSignUpData, validateLoginData };
