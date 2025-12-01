import StorageService from "./storageService";

export { StorageService };

export default function () {
	return new StorageService();
}
