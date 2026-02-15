import { KHQR } from "./khqr.js";

async function test() {
    const khqr = new KHQR("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjp7ImlkIjoiZjY2OWViYzkwY2IxNDE3YyJ9LCJpYXQiOjE3NjM1MzQwMjYsImV4cCI6MTc3MTMxMDAyNn0.csw48Y5NQA_nfNOGNwf1qWZoL3f6OU-SLDzhlziWwZ0");

    // 1. Create QR
    const qr = khqr.create_qr(
        "heng_puyvong2@aclb",
        "PuyvongShop",
        "Phnom Penh",
        1.25,
        "USD",
        "Store A",
        "85569717070",
        "BILL001",
        "TL01",
        false
    );


    console.log("QR:", qr);

    // 2. MD5
    const md5 = await khqr.generate_md5(qr);
    console.log("MD5:", md5);

    // 3. Deep Link
    const link = await khqr.generate_deeplink(qr);
    console.log("Deep Link:", link);

    // 4. Check Payment
    const status = await khqr.check_payment(md5);
    console.log("Payment:", status);
}

test();
