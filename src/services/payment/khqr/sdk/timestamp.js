import { EMV } from "./emv.js";

const emv = new EMV();

export class TimeStamp {
    constructor() {
        this.language_preference = emv.language_perference;
        this.timestamp_tag = emv.timestamp_tag;
    }

    value() {
        // Current timestamp in milliseconds (same as Python time.time() * 1000)
        const timestamp = Date.now().toString();

        // Length of timestamp, 2-digit string
        const lengthOfTimestamp = timestamp.length.toString().padStart(2, "0");

        // Combine language preference + length + timestamp
        const result = `${this.language_preference}${lengthOfTimestamp}${timestamp}`;

        // Total length of result (2 digits)
        const lengthResult = result.length.toString().padStart(2, "0");

        // Final formatted output
        return `${this.timestamp_tag}${lengthResult}${result}`;
    }
}
