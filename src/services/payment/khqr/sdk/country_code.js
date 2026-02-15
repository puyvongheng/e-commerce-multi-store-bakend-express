import { EMV } from "./emv.js";

const emv = new EMV();

export class CountryCode {
    constructor() {
        this.country_code_tag = emv.country_code;
        this.default_country_code = emv.default_country_code;
    }

    value(country_code = null) {
        // Use default if no country code provided
        if (!country_code) {
            country_code = this.default_country_code;
        }

        // Length must be 2-digit number
        const length = country_code.length.toString().padStart(2, "0");

        return `${this.country_code_tag}${length}${country_code}`;
    }
}
