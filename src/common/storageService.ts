/* eslint-disable no-console */
import { Client } from "minio";
import { camelCase } from "lodash";
interface StorageServiceProps {
    region: string;
    storage: Client;
    buckets: Record<string, string> | null;
}
const getBuckets = (): Record<string, string> | null => {
	const bucketBulk = process.env.STORAGE_BUCKETS || "";
	const bucketList = bucketBulk.split(",");
	if (bucketList.length) {
		return bucketList.reduce<Record<string, string>>((prev, curr) => {
			const key = camelCase(curr);
			prev[key] = curr;
			return prev;
		}, {});
	}
	return null;
};

class StorageService implements StorageServiceProps {
	region: string;
	storage: Client;
	buckets;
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
		return new Client({
			region : process.env.STORAGE_REGION,
			endPoint : process.env.STORAGE_ENDPOINT || "",
			...(process.env.STORAGE_SSL
				? { useSSL: true }
				: {
					port : Number(process.env.STORAGE_PORT) || 9000,
					useSSL : !!process.env.STORAGE_SSL
				}),
			accessKey : process.env.STORAGE_ACCESS_KEY || "",
			secretKey : process.env.STORAGE_SECRET_KEY || ""
		});
	}

	/**
   * @author Jeet Mehta
   * @description Creating new bucket if it's not available
   */
	async createBuckets(): Promise<void> {
		try {
			if (this.buckets && typeof this.buckets === "object") {
				await Promise.all(
					Object.keys(this.buckets).map(async bucket => {
						const avail = await this.storage.bucketExists(this.buckets![bucket]);
						if (!avail) {
							return this.storage.makeBucket(this.buckets![bucket], this.region);
						}
						return true;
					})
				);
			} else {
				console.log("No buckets to create");
			}
		} catch (error) {
			console.log("Something went wrong while creating bucket", error);
		}
	}

	/**
   * @author Jeet Mehta
   * @description To upload a single file
   * @param file The file object
   * @param bucket Name of the bucket
   * @returns File details
   */
	async uploadSingle(file: Express.Multer.File, bucket: string, folderPath: string | null = null) {
		try {
			const fileOriginalName = file.originalname;
			const fileName = `${new Date().getTime()}-${file.originalname}`;
			const key = folderPath ? `${folderPath}/${fileName}` : fileName;
            
			await this.storage.putObject(
				bucket,
				key,
				file.buffer,
				file.buffer.length,
				{ "Content-Type": file.mimetype }
			);
    
			return {
				fileName,
				fileOriginalName
			};
		} catch (error) {
			console.log("Something went wrong while uploading image", error);
			throw error; // Re-throw the error after logging
		}
	}

	/**
   * @author Jeet Mehta
   * @param files Array of file objects
   * @param bucket Name of the bucket
   * @returns Array of File details
   */
	async uploadMultiple(files: Express.Multer.File[], bucket: string) {
		return Promise.all(files.map(file => this.uploadSingle(file, bucket)));
	}

	/**
   * @author Jeet Mehta
   * Returns url of provided file
   * @param fileName Name of the file
   * @param bucket Name of the bucket
   * @returns File url
   */
	async getFileUrl(fileName: string, bucket: string,expiresIn = 3600) {
		const url = await this.storage.presignedUrl("GET", bucket, fileName,expiresIn);
		return url;
	}

	/**
   * @author Jeet Mehta
   * Returns urls of provided files
   * @param fileName Names of the files
   * @param bucket Name of the bucket
   * @returns File urls
   */
	async getFileUrls(fileNames: string[], bucket: string) {
		return Promise.all(fileNames.map(fileName => this.getFileUrl(fileName, bucket)));
	}

	/**
   * @author Jeet Mehta
   * To get the readable object of the file
   * @param fileName Name of the file
   * @param bucket Bucket Name
   * @returns Readable stream object of file
   */
	async getSingle(fileName: string, bucket: string) {
		return this.storage.getObject(bucket, fileName);
	}

	/**
   * @author Jeet Mehta
   * @description To get readable objects of multiple files
   * @param fileNames Array of file names
   * @param bucket Bucket Name
   * @returns Array of readable stream objects of file
   */
	async getMultiple(fileNames: string[], bucket: string) {
		return Promise.all(fileNames.map(fileName => this.getSingle(fileName, bucket)));
	}

	/**
   * @author Jeet Mehta
   * @description Call to delete the file from the bucket
   * @param fileName Name of the file
   * @param bucket Name of the bucket
   */
	async deleteFile(fileName: string, bucket: string) {
		return await this.storage.removeObject(bucket, fileName);
	}

	/**
   * @author Jeet Mehta
   * @description Call to delete multiple files from the bucket
   * @param fileNames Array of filenames
   * @param bucket Name of the bucket
   */
	async deleteMultipleFiles(fileNames: string[], bucket: string) {
		return Promise.all(fileNames.map(fileName => this.deleteFile(fileName, bucket)));
	}

	async generatePresignedURL(bucket: string, fileName: string) {
		return this.storage.presignedPutObject(bucket, fileName);
	}

	async getReporDownloadURL(filename: string) {
		return this.storage.presignedGetObject("reports", filename, 30);
	}

	storePdf(buffer: Buffer, fileName: string) {
		return this.storage.putObject("reports", fileName, buffer, buffer.length);
	}
}

export default StorageService;
