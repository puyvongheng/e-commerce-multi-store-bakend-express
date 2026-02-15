import { EMV } from "./emv.js";

const emv = new EMV();

export class Amount {
    constructor() {
        this.transaction_amount = emv.transaction_amount;
        this.max_length = emv.invalid_length_amount;
    }

    value(amount) {
        if (typeof amount !== "number" && typeof amount !== "string") {
            throw new Error("Amount must be a number or a string");
        }

        let amountFloat = Number(amount);
        if (isNaN(amountFloat)) {
            throw new Error(`Invalid amount value: ${amount}. Amount must be a number or a string representing a number.`);
        }

        // Format to 2 decimals like Python
        let amountStr = amountFloat.toFixed(2);

        // Remove trailing zeros
        if (amountStr.includes(".")) {
            amountStr = amountStr.replace(/\.?0+$/, "");
        }

        // Length checking
        let lengthOfAmount = amountStr.length + 2;
        if (lengthOfAmount > this.max_length) {
            throw new Error(
                `Formatted Amount exceeds maximum length of ${this.max_length} characters. ` +
                `Your input length: ${lengthOfAmount} characters.`
            );
        }

        // Pad with leading zeros (same as Python zfill(11))
        const padded = amountStr.padStart(11, "0");

        // Length must be 2 digits
        const lengthStr = padded.length.toString().padStart(2, "0");

        return `${this.transaction_amount}${lengthStr}${padded}`;
    }
}
