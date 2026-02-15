import { EMV } from "./emv.js";

const emv = new EMV();

export class MCC {
    constructor() {
        this.merchant_category_code_tag = emv.merchant_category_code;
        this.default_merchant_category_code = emv.default_merchant_category_code;
    }

    value(category_code = null) {
        // Use default if no category code given
        if (!category_code) {
            category_code = this.default_merchant_category_code;
        }

        // Validate category code
        if (!/^\d+$/.test(category_code) || category_code.length < 4) {
            throw new Error("Category code must be a numeric string with at least 4 digits.");
        }

        // Length must be 2 digits
        const length = category_code.length.toString().padStart(2, "0");

        return `${this.merchant_category_code_tag}${length}${category_code}`;
    }
}
