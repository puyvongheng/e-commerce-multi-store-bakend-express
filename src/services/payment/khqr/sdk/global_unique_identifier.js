import { EMV } from "./emv.js";

const emv = new EMV();

export class GlobalUniqueIdentifier {
    constructor() {
        this.payload_format_indicator = emv.payload_format_indicator;
        this.merchant_account_information_individual = emv.merchant_account_information_individual;
        this.max_length = emv.invalid_length_bakong_account;
    }

    value(bank_account) {
        // Must be string
        if (typeof bank_account !== "string") {
            throw new TypeError("Bank account must be a string.");
        }

        // Validate bank account length
        if (bank_account.length > this.max_length) {
            throw new Error(
                `Bank account cannot exceed ${this.max_length} characters. ` +
                `Your input length: ${bank_account.length} characters.`
            );
        }

        // Length of bank account (2 digits)
        const bankAccLength = bank_account.length.toString().padStart(2, "0");

        // Inner data: payload_format_indicator + length + bank_account
        const result = `${this.payload_format_indicator}${bankAccLength}${bank_account}`;

        // Length of inner result (2 digits)
        const resultLength = result.length.toString().padStart(2, "0");

        // Final formatted output
        return `${this.merchant_account_information_individual}${resultLength}${result}`;
    }
}
