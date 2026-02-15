import { EMV } from "./emv.js";

const emv = new EMV();

export class TransactionCurrency {
    constructor() {
        this.transaction_currency = emv.transaction_currency;
        this.currency_usd = emv.transaction_currency_usd;
        this.currency_khr = emv.transaction_currency_khr;
    }

    value(currency) {
        if (!currency) {
            throw new Error("Currency is required.");
        }

        currency = currency.toUpperCase();

        let currencyValue;

        if (currency === "USD") {
            currencyValue = this.currency_usd;
        } 
        else if (currency === "KHR") {
            currencyValue = this.currency_khr;
        } 
        else {
            throw new Error(
                `Invalid currency code '${currency}'. Supported codes are 'USD' and 'KHR'.`
            );
        }

        // Format length (always 2 digits)
        const length = currencyValue.length.toString().padStart(2, "0");

        return `${this.transaction_currency}${length}${currencyValue}`;
    }
}
