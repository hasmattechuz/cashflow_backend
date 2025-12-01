"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userCreated = void 0;
const filePath = __dirname;
const updatedFilePath = filePath.replace("/lib/", "/src/");
exports.userCreated = {
    subject: "Hello {{name}}!",
    template: `${updatedFilePath}/template.html`,
};
