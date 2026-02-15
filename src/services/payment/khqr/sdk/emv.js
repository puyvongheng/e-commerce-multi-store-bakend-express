export class EMV {
    /**
     * EMV Class contains constants used for encoding and decoding QR codes
     * for transactions supported by the Bakong app.
     */
    constructor() {
        // Default QR Code Types
        this.default_dynamic_qr = "010212";
        this.default_static_qr = "010211";

        // Currency Codes
        this.transaction_currency_usd = "840";  // USD
        this.transaction_currency_khr = "116";  // KHR
        this.transaction_currency = "53";

        // Payload and Point of Initiation
        this.payload_format_indicator = "00";
        this.default_payload_format_indicator = "01";
        this.point_of_initiation_method = "01";

        // Merchant Information
        this.merchant_name = "59";
        this.merchant_city = "60";
        this.default_merchant_city = "Phnom Penh";
        this.merchant_category_code = "52";
        this.default_merchant_category_code = "5999";

        // QR Code Identifiers
        this.static_qr = "11";
        this.dynamic_qr = "12";
        this.merchant_account_information_individual = "29";
        this.merchant_account_information_merchant = "30";

        // Transaction Details
        this.transaction_amount = "54";
        this.default_transaction_amount = "0";
        this.country_code = "58";
        this.default_country_code = "KH";

        // Additional Data Tags
        this.addtion_data_tag = "62";
        this.billnumber_tag = "01";
        this.addition_data_field_mobile_number = "02";
        this.store_label = "03";
        this.terminal_label = "07";
        this.purpose_of_transaction = "08";
        this.timestamp_tag = "99";
        this.merchant_information_language_template = "64";

        // Language Preferences
        this.language_perference = "00";
        this.merchant_name_alternative_language = "01";
        this.merchant_city_alternative_language = "02";

        // UnionPay Specific
        this.unionpay_merchant_account = "15";

        // CRC Tag
        this.crc = "63";
        this.crc_length = "04";
        this.default_crc_tag = "6304";

        // Invalid Length Constraints
        this.invalid_length_khqr = 2;
        this.invalid_length_merchant_name = 25;
        this.invalid_length_bakong_account = 32;
        this.invalid_length_amount = 13;
        this.invalid_length_country_code = 3;
        this.invalid_length_merchant_category_code = 4;
        this.invalid_length_merchant_city = 15;
        this.invalid_length_timestamp = 13;
        this.invalid_length_transaction_amount = 14;
        this.invalid_length_transaction_currency = 3;
        this.invalid_length_bill_number = 25;
        this.invalid_length_store_label = 25;
        this.invalid_length_terminal_label = 25;
        this.invalid_length_purpose_of_transaction = 25;
        this.invalid_length_merchant_id = 32;
        this.invalid_length_acquiring_bank = 32;
        this.invalid_length_mobile_number = 25;
        this.invalid_length_account_information = 32;
        this.invalid_length_merchant_name_language_template = 99;
        this.invalid_length_upi_merchant = 99;
        this.invalid_length_language_perference = 2;
        this.invalid_length_merchant_name_alternative_language = 25;
        this.invalid_length_merchant_city_alternative_language = 15;
    }
}
