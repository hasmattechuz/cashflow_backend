"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const languages = { en: {} };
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
