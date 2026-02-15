export class CRC {
    constructor() {
        this.crc = "6304";
        this.default_crc_tag = "6304";
    }

    calculate_crc16(data) {
        let crc = 0xFFFF;
        const polynomial = 0x1021;

        const bytes = new TextEncoder().encode(data);

        for (let byte of bytes) {
            crc ^= (byte << 8);

            for (let i = 0; i < 8; i++) {
                if (crc & 0x8000) {
                    crc = ((crc << 1) ^ polynomial) & 0xFFFF;
                } else {
                    crc = (crc << 1) & 0xFFFF;
                }
            }
        }

        return crc;
    }

    crc16_hex(data) {
        return this.calculate_crc16(data)
            .toString(16)
            .toUpperCase()
            .padStart(4, "0");
    }

    value(data) {
        const crc = this.crc16_hex(data + this.default_crc_tag);
        const len = crc.length.toString().padStart(2, "0");
        return `63${len}${crc}`;
    }
}
