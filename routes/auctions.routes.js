const express = require("express");
const auctionsController = require("../controllers/auctions.controller");
const {
  validateAuctionIdParam,
  validateAuctionListQuery,
  validateBidBody,
  validateCreateAuctionBody,
  validateNowBody,
  validateNowQuery,
} = require("../middleware/validate");

const router = express.Router();

router.post("/", validateCreateAuctionBody, auctionsController.createAuction);
router.get("/", validateAuctionListQuery, auctionsController.listAuctions);
router.get("/:id", validateAuctionIdParam, validateNowQuery, auctionsController.getAuction);
router.post("/:id/bid", validateAuctionIdParam, validateBidBody, auctionsController.placeBid);
router.post("/:id/settle", validateAuctionIdParam, validateNowBody, auctionsController.settleAuction);
router.post("/:id/cancel", validateAuctionIdParam, validateNowBody, auctionsController.cancelAuction);
router.get("/:id/bids", validateAuctionIdParam, auctionsController.getBids);

module.exports = router;
