import { EMV } from "./emv.js";

const emv = new EMV();

export class MerchantCity {
    constructor() {
        this.merchant_city_tag = emv.merchant_city;
        this.max_length = emv.invalid_length_merchant_city;
    }

    value(merchant_city) {
        // Validate city
        if (!merchant_city) {
            throw new Error("Merchant city cannot be empty.");
        }

        const length = merchant_city.length;

        if (length > this.max_length) {
            throw new Error(
                `Merchant City cannot exceed ${this.max_length} characters. Your input length: ${length} characters.`
            );
        }

        // Length must be 2 digits
        const lengthStr = length.toString().padStart(2, "0");

        return `${this.merchant_city_tag}${lengthStr}${merchant_city}`;
    }
}
