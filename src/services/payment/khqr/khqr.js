import { CRC } from "./sdk/crc.js";
import { MCC } from "./sdk/mcc.js";
import { HASH } from "./sdk/hash.js";
import { Amount } from "./sdk/amount.js";
import { TimeStamp } from "./sdk/timestamp.js";
import { CountryCode } from "./sdk/country_code.js";
import { MerchantCity } from "./sdk/merchant_city.js";
import { MerchantName } from "./sdk/merchant_name.js";
import { PointOfInitiation } from "./sdk/point_of_initiation.js";
import { TransactionCurrency } from "./sdk/transaction_currency.js";
import { AdditionalDataField } from "./sdk/additional_data_field.js";
import { PayloadFormatIndicator } from "./sdk/payload_format_indicator.js";
import { GlobalUniqueIdentifier } from "./sdk/global_unique_identifier.js";

export class KHQR {
    constructor(bakongToken = null) {
        this.crc = new CRC();
        this.mcc = new MCC();
        this.hash = new HASH();
        this.amount = new Amount();
        this.timestamp = new TimeStamp();
        this.country_code = new CountryCode();
        this.merchant_city = new MerchantCity();
        this.merchant_name = new MerchantName();
        this.point_of_initiation = new PointOfInitiation();
        this.transaction_currency = new TransactionCurrency();
        this.additional_data_field = new AdditionalDataField();
        this.payload_format_indicator = new PayloadFormatIndicator();
        this.global_unique_identifier = new GlobalUniqueIdentifier();
        this.bakongToken = bakongToken;

        this.bakongApi = "https://api-bakong.nbc.gov.kh/v1";
    }

    create_qr(bank_account, merchant_name, merchant_city, amount,
        currency, store_label, phone_number, bill_number,
        terminal_label, isStatic = false) {

        let qr = "";

        qr += this.payload_format_indicator.value();
        qr += isStatic ? this.point_of_initiation.static() : this.point_of_initiation.dynamic();

        qr += this.global_unique_identifier.value(bank_account);
        qr += this.mcc.value();
        qr += this.country_code.value();
        qr += this.merchant_name.value(merchant_name);
        qr += this.merchant_city.value(merchant_city);
        qr += this.timestamp.value();

        if (!isStatic) {
            qr += this.amount.value(amount);
        }

        qr += this.transaction_currency.value(currency);
        qr += this.additional_data_field.value(
            store_label,
            phone_number,
            bill_number,
            terminal_label
        );

        qr += this.crc.value(qr);

        return qr;
    }



    async generate_deeplink(qr, callback = "https://bakong.nbc.org.kh",
        appIconUrl = "https://bakong.nbc.gov.kh/images/logo.svg",
        appName = "MyAppName") {

        if (!this.bakongToken)
            throw new Error("Bakong Developer Token is required");

        const payload = {
            qr,
            sourceInfo: {
                appIconUrl,
                appName,
                appDeepLinkCallback: callback
            }
        };

        const res = await fetch(this.bakongApi + "/generate_deeplink_by_qr", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.bakongToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (data.responseCode === 0)
            return data.data.shortLink;

        if (data.responseCode === 1)
            throw new Error(data.status.message);
    }

    generate_md5(qr) {
        return this.hash.md5(qr);
    }

    // :: មិនអាច check_paymentបានទេបើសិនជាប្រ no htpps   CORS

    async check_payment(md5) {
        if (!this.bakongToken)
            throw new Error("Bakong Developer Token is required");

        const payload = { md5 };

        const res = await fetch(this.bakongApi + "/check_transaction_by_md5", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.bakongToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (data.responseCode === 0)
            return "PAID";

        if (data.responseCode === 1 && data.errorCode === 6)
            throw new Error("Your Developer Token is incorrect or expired");

        return "UNPAID";
    }

    async check_bulk_payments(md5_list) {
        if (!this.bakongToken)
            throw new Error("Bakong Developer Token is required");

        const res = await fetch(this.bakongApi + "/check_transaction_by_md5_list", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.bakongToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(md5_list)
        });

        const data = await res.json();

        if (data.responseCode === 0) {
            return data.data
                .filter(x => x.status === "SUCCESS")
                .map(x => x.md5);
        }

        if (data.responseCode === 1 && data.errorCode === 6)
            throw new Error("Your Developer Token is incorrect or expired");

        return [];
    }







}
