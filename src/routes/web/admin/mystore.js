import express from "express";
import {
    getStores,
    createStore,
    editStore,
    deleteStore,
    getMyStore,
    upload as storeUpload,
    withdrawStoreFunds,
    getStoreWithdrawalHistory,
    updateStoreDeliveryMethods
} from "../../../controllers/admin/StoreController.js";

const router = express.Router();

router.get("/my-store", getMyStore);
router.get("/stores", getStores);
router.post("/stores/create", storeUpload.fields([{ name: 'logo', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]), createStore);
router.post("/stores/edit/:id", storeUpload.fields([{ name: 'logo', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]), editStore);
router.post("/stores/delete/:id", deleteStore);
router.post("/stores/withdraw", withdrawStoreFunds);
router.get("/stores/:storeId/withdrawals", getStoreWithdrawalHistory);
router.post("/my-store/delivery-methods", updateStoreDeliveryMethods);

export default router;