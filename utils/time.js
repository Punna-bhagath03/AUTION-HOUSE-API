const { ValidationError } = require("./errors");

const ISO_DATETIME_WITH_TZ_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:?\d{2})$/;

const AUCTION_STATUS = {
  UPCOMING: "UPCOMING",
  ACTIVE: "ACTIVE",
  ENDED: "ENDED",
  SETTLED: "SETTLED",
  CANCELLED: "CANCELLED",
};

function isIsoDatetimeWithTimezone(value) {
  if (typeof value !== "string" || !ISO_DATETIME_WITH_TZ_REGEX.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);
  return !Number.isNaN(timestamp);
}

function parseIsoDatetime(value, fieldName) {
  if (!isIsoDatetimeWithTimezone(value)) {
    throw new ValidationError(`${fieldName} must be a full ISO datetime with timezone`);
  }

  return new Date(value);
}

function getNowDate(nowOverride) {
  if (nowOverride === undefined || nowOverride === null) {
    return new Date();
  }

  return parseIsoDatetime(nowOverride, "now");
}

function computeAuctionStatus(auction, nowDate) {
  if (auction.cancelled) {
    return AUCTION_STATUS.CANCELLED;
  }

  if (auction.settled) {
    return AUCTION_STATUS.SETTLED;
  }

  const startAt = parseIsoDatetime(auction.startAt, "startAt");
  const endAt = parseIsoDatetime(auction.endAt, "endAt");

  if (nowDate < startAt) {
    return AUCTION_STATUS.UPCOMING;
  }

  if (nowDate >= endAt) {
    return AUCTION_STATUS.ENDED;
  }

  return AUCTION_STATUS.ACTIVE;
}

function toIsoString(date) {
  return date.toISOString();
}

module.exports = {
  AUCTION_STATUS,
  computeAuctionStatus,
  getNowDate,
  isIsoDatetimeWithTimezone,
  parseIsoDatetime,
  toIsoString,
};
