import { EMV } from "./emv.js";

const emv = new EMV();

export class AdditionalDataField {
    constructor() {
        this.additional_data_tag = emv.addtion_data_tag;
        this.store_label_tag = emv.store_label;
        this.mobile_number_tag = emv.addition_data_field_mobile_number;
        this.bill_number_tag = emv.billnumber_tag;
        this.terminal_label_tag = emv.terminal_label;

        this.store_label_length = emv.invalid_length_store_label;
        this.mobile_number_length = emv.invalid_length_mobile_number;
        this.bill_number_length = emv.invalid_length_bill_number;
        this.terminal_label_length = emv.invalid_length_terminal_label;
    }

    // Format tag + 2-digit length + value
    _format_value(tag, value) {
        const valueStr = String(value);
        const lengthStr = valueStr.length.toString().padStart(2, "0");
        return `${tag}${lengthStr}${valueStr}`;
    }

    // Length validation
    _validate_length(value, maxLength, fieldName) {
        if (String(value).length > maxLength) {
            throw new Error(
                `${fieldName} cannot exceed ${maxLength} characters. ` +
                `Your input length: ${String(value).length} characters.`
            );
        }
    }

    store_label_value(store_label) {
        this._validate_length(store_label, this.store_label_length, "Store label");
        return this._format_value(this.store_label_tag, store_label);
    }

    phone_number_value(phone_number) {
        this._validate_length(phone_number, this.mobile_number_length, "Phone number");
        return this._format_value(this.mobile_number_tag, phone_number);
    }

    bill_number_value(bill_number) {
        this._validate_length(bill_number, this.bill_number_length, "Bill number");
        return this._format_value(this.bill_number_tag, bill_number);
    }

    terminal_label_value(terminal_label) {
        this._validate_length(terminal_label, this.terminal_label_length, "Terminal label");
        return this._format_value(this.terminal_label_tag, terminal_label);
    }

    value(store_label, phone_number, bill_number, terminal_label) {
        const combined =
            this.bill_number_value(bill_number) +
            this.phone_number_value(phone_number) +
            this.store_label_value(store_label) +
            this.terminal_label_value(terminal_label);

        const lengthStr = combined.length.toString().padStart(2, "0");

        return `${this.additional_data_tag}${lengthStr}${combined}`;
    }
}
