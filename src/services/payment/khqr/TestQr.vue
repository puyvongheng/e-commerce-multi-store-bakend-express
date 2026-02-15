<template>
  <div class="p-4">
    <h2 class="text-xl font-bold mb-4">KHQR Test</h2>

    <!-- Amount Input -->
    <div class="mb-4">
      <label class="font-semibold">Amount ($)</label>
      <input
        v-model="amount"
        type="number"
        class="border p-2 rounded w-full"
        placeholder="Enter amount"
      />
    </div>

    <button
      class="px-4 py-2 bg-blue-600 text-white rounded"
      @click="generateQr"
    >
      Generate QR
    </button>

    <div v-if="qrString" class="mt-6">
      <h3 class="font-semibold mb-2">Scan This QR:</h3>

      <!-- QR Code UI -->
      <qrcode-vue
        :value="qrString"
        :size="230"
        level="H"
        class="mx-auto"
      />

      <p class="mt-4"><strong>MD5:</strong> {{ md5 }}</p>

      <button
        class="px-4 py-2 mt-4 bg-green-600 text-white rounded"
        @click="startChecking"
      >
        Start Checking Payment
      </button>
    </div>

    <!-- Payment Status -->
    <div v-if="status" class="mt-4 text-lg">
      Status: <strong>{{ status }}</strong>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";
import QrcodeVue from "qrcode.vue";

const amount = ref(1);
const qrString = ref(null);
const md5 = ref(null);
const status = ref(null);

let intervalId = null;

// Generate QR
const generateQr = async () => {
  status.value = null;

  const res = await axios.get("/qr/create", {
    params: {
      amount: amount.value,
    },
  });

  qrString.value = res.data.qr_string;
  md5.value = res.data.md5;
};

// Auto check payment
const startChecking = () => {
  if (!md5.value) return;

  intervalId && clearInterval(intervalId);

  intervalId = setInterval(async () => {
    const res = await axios.get(`/qr/status/${md5.value}`);

    status.value = res.data.status;

    if (status.value === "PAID") {
      clearInterval(intervalId);
      alert("Payment Received!");
    }
  }, 2500);
};
</script>

<style>
/* Optional styles */
</style>
