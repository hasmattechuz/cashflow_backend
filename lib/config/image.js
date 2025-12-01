"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const resourceToUrl = (resource, fileName, fileExtension) => {
    const baseUrl = 'https://' + process.env.STORAGE_ENDPOINT;
    switch (resource) {
        case 'image':
            return `${baseUrl}/hirehost-dev-profile-images/${fileName}.${fileExtension}`;
        case 'resume':
            return `${baseUrl}/hirehost-dev-resume-files/${fileName}.${fileExtension}`;
        case 'video':
            return `${baseUrl}/hirehost-dev-intro-videos/${fileName}.${fileExtension}`;
        case 'certificate':
            return `${baseUrl}/hirehost-dev-certificates/${fileName}.${fileExtension}`;
        case 'coverLetter':
            return `${baseUrl}/hirehost-dev-cover-letter/${fileName}.${fileExtension}`;
        default:
            throw new Error('Invalid resource type');
    }
};
exports.default = resourceToUrl;
