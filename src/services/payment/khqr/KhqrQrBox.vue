<template>
    <a-spin :spinning="loading">

        <div class="poster-wrapper">
            <div class="poster-card">

                <!-- Top BANK LOGO -->
                <!-- <div class="bank-logo">BANK LOGO</div> -->

                    <div class="bank-logo">
                        <img :src="KHQR_LOGO" alt="KHQR Logo" class="khqr-logo-img" />
                    </div>


                    <dev class="khqr-header-header-cut">
                        <div class="header-cut"></div>
                    </dev>
                




                <!-- NAME + AMOUNT -->
                <div class="info-box">
                    <div class="name">{{ name }}</div>
                    <div class="amount">{{ formattedAmount }}</div>
                </div>

                <!-- <div class="line"></div>

                <div class="dash-line"></div> -->


                <!-- small text -->
                <!-- <div class="qr-text">Scan Pay Done.</div> -->



                <div class="poster-separator"></div>


                <!-- QR CENTER -->
                <div class="qr-box">

                    
                    <a-qrcode :value="value" error-level="H" :size="size" :bordered="true" :status="status"
                        :statusRender="statusRender" :onRefresh="onRefresh" :icon="USD_ICON" />
                </div>

                <!-- KHQR Branding Bottom Left -->
                <div class="khqr-brand">Powered by KHQR</div>
            </div>

            <!-- Background gradient shapes -->
            <div class="bg-shape bg1"></div>
            <div class="bg-shape bg2"></div>
        </div>

    </a-spin>
</template>

<script setup>
    import USD_ICON from './USD.webp';
    import KHQR_LOGO from "./KHQR.webp";
    import {  computed } from "vue";

    

    const props = defineProps({
        value: String,
        size: { type: Number, default: 200 },
        loading: Boolean,
        icon: String,
        name: { type: String, default: "PUYVONG HENG" },
        amount: { type: Number, default: 1110 },
        currency: { type: String, default: "KHR" },
        status: { type: String, default: "active" },
        statusRender: Function,
        onRefresh: Function,
    });
    const formattedAmount = computed(() =>
        new Intl.NumberFormat("en-US").format(props.amount) + " " + props.currency
    );

    
  
</script>

<style scoped>




    /* INFO AREA */
    .info-box {
        padding: 18px 25px 10px 25px;
        text-align: left;
    }

    .name {
        font-size: 14px;
        color: #444;
        margin-bottom: 3px; 
    }

    .amount {
        font-size: 26px;
        font-weight: bold;
        margin-top: -5px;
    }


    .bank-logo {
        background-color: #D20000FF;
        border-radius: 22px 22px 0px 0px;

    }

    .khqr-header-header-cut {
        background: #80E50400;
        /* KHQR red */
        height: 30px;
        width: 100%;
        /* border-top-left-radius: 22px;
            border-top-right-radius: 22px; */

        display: flex;
        justify-content: end;
        align-items: center;
        margin: 0;
        padding: 0;
        top: 0;

        overflow: hidden;
        /* important for cut corner */
    }


    .header-cut {
        height: 30px;
        bottom: 0;
        right: 0;
        transform: scale(1) skew(50deg)translate(15px, 0px);

        -webkit-transform: scale(2) skew(50deg)translate(15px, 0px);
        border-left: 28px solid #D20000FF;
    }


    .khqr-logo-img {
        width: 70px;
        height: 70px;
        object-fit: contain;
        top: 0;
        margin: 0 auto 0px auto;

        display: block;
        /* 
        filter:
            brightness(0) invert(17%) sepia(91%) saturate(7490%) hue-rotate(0deg) brightness(103%) contrast(122%); */
    }

    .line {
        width: 60%;
        height: 1px;
        background: #ddd;
        margin: 8px auto 16px auto;

    }

    .poster-separator {
        width: 90%;
        height: 1px;
        border-bottom: 1px dashed #cfcfcf;
        margin: 10px auto 15px auto;
    }

    /* =========== MAIN WRAPPER ============= */
    .poster-wrapper {
        position: relative;
        width: 380px;
        height: 540px;
        margin: auto;
        display: flex;

    }

    /* =========== WHITE POSTER ============= */
    .poster-card {
        position: relative;
        width: 320px;
        height: 480px;
        border-radius: 22px;
        /* padding-top: 30px; */
        text-align: center;
        z-index: 5;

        box-shadow:
            0 10px 25px rgba(0, 0, 0, 0.15),
            0 3px 8px rgba(0, 0, 0, 0.10);
    }

    /* ========= BANK LOGO ========= */
    .bank-logo {
        font-size: 22px;
        font-weight: bold;
        color: #d20000;
    }

    /* ========= TEXT UNDER LOGO ========= */
    .qr-text {
        font-size: 14px;
        color: #555;
        margin-bottom: 20px;
    }

    /* ========= QR CENTER ========== */
    .qr-box {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-bottom: 30px;
    }

    /* ========= KHQR Branding ========== */
    .khqr-brand {
        position: absolute;
        bottom: 18px;
        left: 24px;
        font-size: 12px;
        opacity: 0.6;
    }

    /* ========= BACKGROUND SHAPES ========== */
    .bg-shape {
        position: absolute;
        width: 150px;
        height: 180px;
        border-radius: 30px;
        filter: blur(40px);
        opacity: 0.65;
        z-index: 1;
    }

    .bg1 {
        background: #d428ff;
        top: 0;
        right: -20px;
    }

    .bg2 {
        background: #336bff;
        bottom: 0;
        left: -20px;
    }







    /* ===================================== */
    /* =========== RESPONSIVE ============== */
    /* ===================================== */

    /* MOBILE  (≤ 480px) */
    @media (max-width: 480px) {
        .poster-wrapper {
            width: 100%;
            height: auto;
            /* padding: 20px 10px; */
        }

        .poster-card {
            width: 100%;
            height: auto;
            padding: 2px;
            border-radius: 18px;
        }

        .bank-logo {
            font-size: 18px;
        }

        .qr-text {
            font-size: 13px;
            margin-bottom: 14px;
        }

        .qr-box {
            margin-bottom: 20px;
            /* transform: scale(0.9); */
        }

        .khqr-brand {
            bottom: 12px;
            left: 12px;
            font-size: 10px;
        }

        /* background shapes scale down */
        .bg-shape {
            width: 110px;
            height: 130px;
            filter: blur(32px);
        }
    }

    /* TABLET (481px – 768px) */
    @media (max-width: 768px) {
        .poster-wrapper {
            width: 100%;
            height: auto;
            padding: 0px;
        }

        .poster-card {
            width: 100%;
            height: auto;
            padding: 28px;
        }

        .qr-box {
            transform: scale(0.95);
        }

        .bg-shape {
            width: 130px;
            height: 160px;
            filter: blur(35px);
        }
    }

    /* LARGE DESKTOP (≥1200px) auto upscale */
    @media (min-width: 1200px) {
        .poster-wrapper {
            transform: scale(1.05);
        }
    }


</style>