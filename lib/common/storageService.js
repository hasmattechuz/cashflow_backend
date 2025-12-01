"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable no-console */
const minio_1 = require("minio");
const lodash_1 = require("lodash");
const getBuckets = () => {
    const bucketBulk = process.env.STORAGE_BUCKETS || "";
    const bucketList = bucketBulk.split(",");
    if (bucketList.length) {
        return bucketList.reduce((prev, curr) => {
            const key = (0, lodash_1.camelCase)(curr);
            prev[key] = curr;
            return prev;
        }, {});
    }
    return null;
};
class StorageService {
    constructor() {
        this.buckets = getBuckets();
        this.region = process.env.STORAGE_REGION || "us-east-2";
        this.storage = this.initializeClient();
    }
    /**
   * @author Jeet Mehta
   * Initialize the app to get the minio instance
   * @returns Minio Instance
   */
    initializeClient() {
        return new minio_1.Client(Object.assign(Object.assign({ region: process.env.STORAGE_REGION, endPoint: process.env.STORAGE_ENDPOINT || "" }, (process.env.STORAGE_SSL
            ? { useSSL: true }
            : {
                port: Number(process.env.STORAGE_PORT) || 9000,
                useSSL: !!process.env.STORAGE_SSL
            })), { accessKey: process.env.STORAGE_ACCESS_KEY || "", secretKey: process.env.STORAGE_SECRET_KEY || "" }));
    }
    /**
   * @author Jeet Mehta
   * @description Creating new bucket if it's not available
   */
    createBuckets() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (this.buckets && typeof this.buckets === "object") {
                    yield Promise.all(Object.keys(this.buckets).map((bucket) => __awaiter(this, void 0, void 0, function* () {
                        const avail = yield this.storage.bucketExists(this.buckets[bucket]);
                        if (!avail) {
                            return this.storage.makeBucket(this.buckets[bucket], this.region);
                        }
                        return true;
                    })));
                }
                else {
                    console.log("No buckets to create");
                }
            }
            catch (error) {
                console.log("Something went wrong while creating bucket", error);
            }
        });
    }
    /**
   * @author Jeet Mehta
   * @description To upload a single file
   * @param file The file object
   * @param bucket Name of the bucket
   * @returns File details
   */
    uploadSingle(file, bucket, folderPath = null) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const fileOriginalName = file.originalname;
                const fileName = `${new Date().getTime()}-${file.originalname}`;
                const key = folderPath ? `${folderPath}/${fileName}` : fileName;
                yield this.storage.putObject(bucket, key, file.buffer, file.buffer.length, { "Content-Type": file.mimetype });
                return {
                    fileName,
                    fileOriginalName
                };
            }
            catch (error) {
                console.log("Something went wrong while uploading image", error);
                throw error; // Re-throw the error after logging
            }
        });
    }
    /**
   * @author Jeet Mehta
   * @param files Array of file objects
   * @param bucket Name of the bucket
   * @returns Array of File details
   */
    uploadMultiple(files, bucket) {
        return __awaiter(this, void 0, void 0, function* () {
            return Promise.all(files.map(file => this.uploadSingle(file, bucket)));
        });
    }
    /**
   * @author Jeet Mehta
   * Returns url of provided file
   * @param fileName Name of the file
   * @param bucket Name of the bucket
   * @returns File url
   */
    getFileUrl(fileName, bucket, expiresIn = 3600) {
        return __awaiter(this, void 0, void 0, function* () {
            const url = yield this.storage.presignedUrl("GET", bucket, fileName, expiresIn);
            return url;
        });
    }
    /**
   * @author Jeet Mehta
   * Returns urls of provided files
   * @param fileName Names of the files
   * @param bucket Name of the bucket
   * @returns File urls
   */
    getFileUrls(fileNames, bucket) {
        return __awaiter(this, void 0, void 0, function* () {
            return Promise.all(fileNames.map(fileName => this.getFileUrl(fileName, bucket)));
        });
    }
    /**
   * @author Jeet Mehta
   * To get the readable object of the file
   * @param fileName Name of the file
   * @param bucket Bucket Name
   * @returns Readable stream object of file
   */
    getSingle(fileName, bucket) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.storage.getObject(bucket, fileName);
        });
    }
    /**
   * @author Jeet Mehta
   * @description To get readable objects of multiple files
   * @param fileNames Array of file names
   * @param bucket Bucket Name
   * @returns Array of readable stream objects of file
   */
    getMultiple(fileNames, bucket) {
        return __awaiter(this, void 0, void 0, function* () {
            return Promise.all(fileNames.map(fileName => this.getSingle(fileName, bucket)));
        });
    }
    /**
   * @author Jeet Mehta
   * @description Call to delete the file from the bucket
   * @param fileName Name of the file
   * @param bucket Name of the bucket
   */
    deleteFile(fileName, bucket) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.storage.removeObject(bucket, fileName);
        });
    }
    /**
   * @author Jeet Mehta
   * @description Call to delete multiple files from the bucket
   * @param fileNames Array of filenames
   * @param bucket Name of the bucket
   */
    deleteMultipleFiles(fileNames, bucket) {
        return __awaiter(this, void 0, void 0, function* () {
            return Promise.all(fileNames.map(fileName => this.deleteFile(fileName, bucket)));
        });
    }
    generatePresignedURL(bucket, fileName) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.storage.presignedPutObject(bucket, fileName);
        });
    }
    getReporDownloadURL(filename) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.storage.presignedGetObject("reports", filename, 30);
        });
    }
    storePdf(buffer, fileName) {
        return this.storage.putObject("reports", fileName, buffer, buffer.length);
    }
}
exports.default = StorageService;
