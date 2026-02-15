import { EMV } from "./emv.js";

const emv = new EMV();

export class MerchantName {
    constructor() {
        this.merchant_name_tag = emv.merchant_name;
        this.max_length = emv.invalid_length_merchant_name;
    }

    value(merchant_name) {
        // Validate merchant name
        if (!merchant_name) {
            throw new Error("Merchant Name cannot be empty.");
        }

        // Check length
        const length = merchant_name.length;

        if (length > this.max_length) {
            throw new Error(
                `Merchant Name cannot exceed ${this.max_length} characters. ` +
                `Your input length: ${length} characters.`
            );
        }

        // Format length with 2 digits
        const lengthStr = length.toString().padStart(2, "0");

        return `${this.merchant_name_tag}${lengthStr}${merchant_name}`;
    }
}
