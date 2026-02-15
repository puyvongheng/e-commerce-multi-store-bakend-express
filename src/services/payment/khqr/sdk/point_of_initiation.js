import { EMV } from "./emv.js";

const emv = new EMV();

export class PointOfInitiation {
    constructor() {
        this.dynamic_qr = emv.default_dynamic_qr;
        this.static_qr = emv.default_static_qr;
    }

    dynamic() {
        return this.dynamic_qr;
    }

    static() {
        return this.static_qr;
    }
}
