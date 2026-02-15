import CryptoJS from 'crypto-js';

export class HASH {
    constructor() {
    }

    md5(data) {
        if (typeof data !== "string") {
            throw new TypeError("Data must be a string.");
        }

        return CryptoJS.MD5(data).toString();
    }
}
