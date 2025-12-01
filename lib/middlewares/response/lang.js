"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const languages = {
    en: {
        NOT_AVAILABLE: "This service is not available",
        GENERAL_ERROR: "Oops! Something went wrong, Please try again.",
        INVALID_CREDENTIALS: "Invalid credentials provided. Please try again",
        NOT_AUTHENTICATED: "You are not authenticated to access this service",
        USER_NOT_FOUND: "User not found.",
        USER_ADDED: "User added successfully.",
        USER_EXIST: "User already exists.",
        USER_DELETED: "User deleted successfully.",
        USER_NOT_EXIST: "User does not exists.",
        DATA_NOT_FOUND: "Data Not Found",
        CHECK_USER_NOT_EXIST: "User Not Found",
        CHECK_USER_ACTIVE: "User Not active",
        VALID_CODE: "InValid Code",
        SUCCESS: "success",
        PASSWORD_CHANGED: "Password updated successfully",
        INVALID_PASSWORD: "Invalid password",
        CHECK_SAME_PASSWORD: "Current password can not be same as old password",
        QUERY_EXIST: "Query is not found",
    },
};
const transform = (message, lang = "en") => {
    if (languages[lang]) {
        if (languages[lang][message]) {
            return languages[lang][message];
        }
        if (languages.en[message]) {
            return languages.en[message];
        }
    }
    else if (languages.en[message]) {
        return languages.en[message];
    }
    return message;
};
exports.default = transform;
