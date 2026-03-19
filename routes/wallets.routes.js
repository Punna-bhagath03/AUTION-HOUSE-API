const express = require("express");
const walletsController = require("../controllers/wallets.controller");
const { validateDepositBody, validateWalletParam } = require("../middleware/validate");

const router = express.Router();

router.post("/deposit", validateDepositBody, walletsController.deposit);
router.get("/:wallet/balance", validateWalletParam, walletsController.getBalance);

module.exports = router;
