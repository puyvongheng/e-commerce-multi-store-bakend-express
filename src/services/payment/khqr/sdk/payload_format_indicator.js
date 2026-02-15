import { EMV } from "./emv.js";

const emv = new EMV();

export class PayloadFormatIndicator {
    constructor() {
        this.payload_format_indicator = emv.payload_format_indicator;
        this.default_payload_format_indicator = emv.default_payload_format_indicator;
    }

    value() {
        // Length must be 2 digits
        const length = this.default_payload_format_indicator.length
            .toString()
            .padStart(2, "0");

        return `${this.payload_format_indicator}${length}${this.default_payload_format_indicator}`;
    }
}
