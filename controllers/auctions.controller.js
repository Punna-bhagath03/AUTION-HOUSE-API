const auctionService = require("../services/auction.service");

function createAuction(req, res, next) {
  try {
    const result = auctionService.createAuction(req.body);

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

function getAuction(req, res, next) {
  try {
    const result = auctionService.getAuction(req.params.id, req.query.now);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

function listAuctions(req, res, next) {
  try {
    const result = auctionService.listAuctions({
      seller: req.query.seller,
      status: req.query.status,
      now: req.query.now,
    });

    return res.status(200).json({ auctions: result });
  } catch (error) {
    return next(error);
  }
}

function placeBid(req, res, next) {
  try {
    const result = auctionService.placeBid(req.params.id, req.body, req.body.now);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

function settleAuction(req, res, next) {
  try {
    const result = auctionService.settleAuction(req.params.id, req.body.now);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

function cancelAuction(req, res, next) {
  try {
    const result = auctionService.cancelAuction(req.params.id, req.body.now);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

function getBids(req, res, next) {
  try {
    const result = auctionService.getAuctionBids(req.params.id);

    return res.status(200).json({ bids: result });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  cancelAuction,
  createAuction,
  getAuction,
  getBids,
  listAuctions,
  placeBid,
  settleAuction,
};
