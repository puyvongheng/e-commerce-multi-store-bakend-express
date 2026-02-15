<template>
    <a-card title="KHQR Generator" class="mx-auto mt-10">

        <!-- Amount -->
        <a-form layout="vertical">
            <a-form-item label="Amount">
                <a-input-number v-model:value="amount" :min="0.1" step="0.1" class="w-full" />
            </a-form-item>
        </a-form>

        <!-- Generate Button -->
        <a-button type="primary" block @click="generateQr" :loading="loading">
            Generate QR
        </a-button>


        <div v-if="qrString" class="text-center mt-4 m-3">
            <a-row justify="center" wrap>

                <a-col :xs="{ span: 24 }" :md="{ span: 12 }" :lg="{ span: 8 }" class="qr-content-col">
                    <KhqrQrBox :value="qrString" :loading="loadingQr" :amount="amount" currency="USD"
                        icon="https://bakong.nbc.gov.kh/images/logo.svg" :status="qrStatus"
                        :statusRender="customStatusRender" :onRefresh="refreshQr" />

                </a-col>
                <a-col :xs="{ span: 24 }" :md="{ span: 12 }" :lg="{ span: 8 }" class="qr-content-col">


                    <!-- NOTE TO USER -->
                    <a-alert message="សម្គាល់" type="info"  class="mt-2">
                        <template #description>
                            សូមស្កេន QR Code ដើម្បីបង់ប្រាក់។<br>
                            បើ QR ផុតកំណត់ សូមចុច <strong>Refresh</strong> ដើម្បីបង្កើតថ្មី!<br>
                            បើសិនជា​ស្កេនហើយមិនទាន់ត្រូវទូទាត់ទេ សូមចុចប៊ូតុង <strong>Check Payment</strong><br>
                            ឬទាក់ទងតាម <strong>069 717 070</strong>។

                            <div class="mt-2">
                                <strong>MD5:</strong> {{ md5 }}
                            </div>
                        </template>
                    </a-alert>




                    <a-button type="success" block class="mt-4" @click="startChecking">
                        Check Payment
                    </a-button>

                    <a-alert v-if="status === 'PAID'" message="សូមអរគុណ… បង់លុយជោគជ័យ!" type="success" show-icon
                        class="mt-3" />

                    <a-alert v-if="qrStatus === 'expired'" message="QR Code ផុតកំណត់!" description="" type="error"
                        class="mt-3" />

                    <a-statistic-countdown title="QR Expire In" :value="deadline" format="HH:mm:ss"
                        @finish="onCountdownFinish" class="mt-3" />

                </a-col>
            </a-row>
        </div>




    </a-card>
</template>

<script setup>
    import { ref, h, watch } from "vue";
    import axios from "axios";
    import KhqrQrBox from "./KhqrQrBox.vue";

    const deadline = ref(null);


    const amount = ref(0.1);
    const qrString = ref(null);
    const md5 = ref(null);
    const status = ref(null);

    const loading = ref(false);
    const loadingQr = ref(false);
    let intervalId = null;

    watch(status, (v) => {
        if (v === "PAID") {
            qrStatus.value = "scanned";
            deadline.value = null; // stop countdown
            clearInterval(intervalId);
        }
    });

    // Generate QR from Laravel API
    const generateQr = async () => {
        loading.value = true;
        status.value = null;
        qrString.value =null ;
        qrStatus.value ="active"


        const res = await axios.get("/qr/create", {
            params: { amount: amount.value }
        });

        qrString.value = res.data.qr_string;
        md5.value = res.data.md5;
        // Countdown 60 sec
        deadline.value = Date.now() + 60 * 1000;

        loading.value = false;
        loadingQr.value = false;
        // ⭐ Auto start checking
        startChecking();

    };

    // When countdown finished
    const onCountdownFinish = () => {
        if (status.value === "PAID") return; // PAID so do not expire
        qrStatus.value = "expired";
    };

    const qrStatus = ref("active");


    const customStatusRender = (info) => {
        if (info.status === "loading") {
            return h("div", [
                h("a-spin"),
                h("p", "Loading...")
            ]);
        }

        if (info.status === "expired") {
            return h("div", [
                h("p", "QR expired"),
                h("a-button", { type: "link", onClick: info.onRefresh }, "Refresh")
            ]);
        }

        if (info.status === "scanned") {
            return h("div", [
                h("p", "Payment Scanned ")
            ]);
        }
    };

    // Auto check payment
    // Auto check payment
    const startChecking = () => {
        if (!md5.value) return;

        // Clear previous interval if exists
        intervalId && clearInterval(intervalId);

        // run every 2.5 seconds
        intervalId = setInterval(async () => {

            // ❌ Stop if expired
            if (qrStatus.value === "expired") {
                clearInterval(intervalId);
       

                return;
            }

            // Call backend status API
            const res = await axios.get("/qr/status/" + md5.value);
            status.value = res.data.status;

            // 🟢 Stop if paid
            if (status.value === "PAID") {
                qrStatus.value = "scanned";  // update QR UI
                deadline.value = null;     // stop countdown

                clearInterval(intervalId);
            }

        }, 2500);
    };
</script>

<style scoped></style>
