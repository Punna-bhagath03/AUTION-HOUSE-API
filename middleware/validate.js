const { ValidationError } = require("../utils/errors");
const {
  AUCTION_STATUS,
  isIsoDatetimeWithTimezone,
  parseIsoDatetime,
} = require("../utils/time");

function validateDepositBody(req, _res, next) {
  const { wallet, amount } = req.body || {};

  if (typeof wallet !== "string" || wallet.trim() === "") {
    return next(new ValidationError("wallet is required"));
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    !Number.isInteger(amount) ||
    amount <= 0
  ) {
    return next(new ValidationError("amount must be a positive integer"));
  }

  return next();
}

function validateWalletParam(req, _res, next) {
  const { wallet } = req.params;

  if (typeof wallet !== "string" || wallet.trim() === "") {
    return next(new ValidationError("wallet parameter is required"));
  }

  return next();
}

function validateCreateAuctionBody(req, _res, next) {
  const { seller, item, startAt, endAt, startingPrice, minIncrement } = req.body || {};

  if (typeof seller !== "string" || seller.trim() === "") {
    return next(new ValidationError("seller is required"));
  }

  if (typeof item !== "string" || item.trim() === "") {
    return next(new ValidationError("item must not be empty"));
  }

  if (!isIsoDatetimeWithTimezone(startAt)) {
    return next(new ValidationError("startAt must be a full ISO datetime with timezone"));
  }

  if (!isIsoDatetimeWithTimezone(endAt)) {
    return next(new ValidationError("endAt must be a full ISO datetime with timezone"));
  }

  const startDate = parseIsoDatetime(startAt, "startAt");
  const endDate = parseIsoDatetime(endAt, "endAt");

  if (endDate <= startDate) {
    return next(new ValidationError("endAt must be greater than startAt"));
  }

  if (
    typeof startingPrice !== "number" ||
    !Number.isFinite(startingPrice) ||
    !Number.isInteger(startingPrice) ||
    startingPrice < 0
  ) {
    return next(new ValidationError("startingPrice must be an integer greater than or equal to 0"));
  }

  if (
    typeof minIncrement !== "number" ||
    !Number.isFinite(minIncrement) ||
    !Number.isInteger(minIncrement) ||
    minIncrement <= 0
  ) {
    return next(new ValidationError("minIncrement must be a positive integer"));
  }

  return next();
}

function validateNowQuery(req, _res, next) {
  const { now } = req.query;

  if (now !== undefined && now !== null && !isIsoDatetimeWithTimezone(now)) {
    return next(new ValidationError("now must be a full ISO datetime with timezone"));
  }

  return next();
}

function validateAuctionListQuery(req, _res, next) {
  const { status } = req.query;

  if (status !== undefined && !Object.values(AUCTION_STATUS).includes(status)) {
    return next(new ValidationError("status must be one of UPCOMING, ACTIVE, ENDED, SETTLED, CANCELLED"));
  }

  return validateNowQuery(req, _res, next);
}

function validateBidBody(req, _res, next) {
  const { bidder, amount } = req.body || {};

  if (typeof bidder !== "string" || bidder.trim() === "") {
    return next(new ValidationError("bidder is required"));
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    !Number.isInteger(amount) ||
    amount <= 0
  ) {
    return next(new ValidationError("amount must be a positive integer"));
  }

  const bidNow = req.body.now;
  if (bidNow !== undefined && bidNow !== null && !isIsoDatetimeWithTimezone(bidNow)) {
    return next(new ValidationError("now must be a full ISO datetime with timezone"));
  }

  return next();
}

function validateNowBody(req, _res, next) {
  const now = req.body.now;

  if (now !== undefined && now !== null && !isIsoDatetimeWithTimezone(now)) {
    return next(new ValidationError("now must be a full ISO datetime with timezone"));
  }

  return next();
}

function validateAuctionIdParam(req, _res, next) {
  const { id } = req.params;

  if (typeof id !== "string" || id.trim() === "") {
    return next(new ValidationError("auction id is required"));
  }

  return next();
}

module.exports = {
  validateAuctionIdParam,
  validateAuctionListQuery,
  validateBidBody,
  validateCreateAuctionBody,
  validateDepositBody,
  validateNowBody,
  validateNowQuery,
  validateWalletParam,
};
