const crypto = require("crypto");
const store = require("../store");
const { getOrCreateWallet } = require("./wallet.service");
const { NotFoundError, ValidationError } = require("../utils/errors");
const { AUCTION_STATUS, computeAuctionStatus, getNowDate, toIsoString } = require("../utils/time");

function getAuctionOrThrow(auctionId) {
  const auction = store.auctions.get(auctionId);

  if (!auction) {
    throw new NotFoundError("Auction not found");
  }

  return auction;
}

function getBidsForAuction(auctionId) {
  return store.bidsByAuction.get(auctionId) || [];
}

function getHighestBid(bids) {
  if (bids.length === 0) {
    return null;
  }

  let highest = bids[0];

  for (let index = 1; index < bids.length; index += 1) {
    const candidate = bids[index];

    if (candidate.amount > highest.amount) {
      highest = candidate;
      continue;
    }

    if (candidate.amount === highest.amount && candidate.placedAt < highest.placedAt) {
      highest = candidate;
    }
  }

  return highest;
}

function toAuctionView(auction, nowDate) {
  const bids = getBidsForAuction(auction.id);
  const highestBid = getHighestBid(bids);

  return {
    ...auction,
    status: computeAuctionStatus(auction, nowDate),
    currentPrice: highestBid ? highestBid.amount : auction.startingPrice,
    bidCount: bids.length,
    highestBidder: highestBid ? highestBid.bidder : null,
  };
}

function createAuction(payload) {
  const now = new Date();
  const auction = {
    id: crypto.randomUUID(),
    seller: payload.seller,
    item: payload.item,
    startAt: payload.startAt,
    endAt: payload.endAt,
    startingPrice: payload.startingPrice,
    minIncrement: payload.minIncrement,
    createdAt: toIsoString(now),
    cancelled: false,
    settled: false,
  };

  store.auctions.set(auction.id, auction);
  store.bidsByAuction.set(auction.id, []);

  return toAuctionView(auction, now);
}

function getAuction(auctionId, nowOverride) {
  const auction = getAuctionOrThrow(auctionId);
  const nowDate = getNowDate(nowOverride);

  return toAuctionView(auction, nowDate);
}

function listAuctions(filters) {
  const nowDate = getNowDate(filters.now);
  const auctions = Array.from(store.auctions.values())
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt))
    .map((auction) => toAuctionView(auction, nowDate))
    .filter((auction) => {
      if (filters.seller && auction.seller !== filters.seller) {
        return false;
      }

      if (filters.status && auction.status !== filters.status) {
        return false;
      }

      return true;
    });

  return auctions;
}

function releaseEscrow(walletAddress, amount) {
  const wallet = getOrCreateWallet(walletAddress);
  wallet.escrowed = Math.max(0, wallet.escrowed - amount);
}

function lockEscrow(walletAddress, amount) {
  const wallet = getOrCreateWallet(walletAddress);
  wallet.escrowed += amount;
}

function placeBid(auctionId, payload, nowOverride) {
  const now = getNowDate(nowOverride);
  const auction = getAuctionOrThrow(auctionId);
  const status = computeAuctionStatus(auction, now);

  if (status !== AUCTION_STATUS.ACTIVE) {
    throw new ValidationError("Auction is not active");
  }

  if (payload.bidder === auction.seller) {
    throw new ValidationError("Seller cannot bid on their own auction");
  }

  const bids = getBidsForAuction(auctionId);
  const currentHighestBid = getHighestBid(bids);
  const requiredMinimum = currentHighestBid
    ? currentHighestBid.amount + auction.minIncrement
    : auction.startingPrice;

  if (payload.amount < requiredMinimum) {
    throw new ValidationError(`Bid amount must be at least ${requiredMinimum}`);
  }

  const currentEscrow = store.auctionEscrows.get(auctionId) || null;
  let previousEscrow = currentEscrow;

  if (currentEscrow && currentEscrow.wallet === payload.bidder) {
    releaseEscrow(payload.bidder, currentEscrow.amount);
    previousEscrow = null;
  }

  const bidderWallet = getOrCreateWallet(payload.bidder);
  const available = bidderWallet.balance - bidderWallet.escrowed;

  if (available < payload.amount) {
    if (currentEscrow && currentEscrow.wallet === payload.bidder) {
      lockEscrow(payload.bidder, currentEscrow.amount);
    }

    throw new ValidationError("Insufficient available balance");
  }

  lockEscrow(payload.bidder, payload.amount);
  store.auctionEscrows.set(auctionId, { wallet: payload.bidder, amount: payload.amount });

  if (previousEscrow && previousEscrow.wallet !== payload.bidder) {
    releaseEscrow(previousEscrow.wallet, previousEscrow.amount);
  }

  const bid = {
    auctionId,
    bidder: payload.bidder,
    amount: payload.amount,
    placedAt: toIsoString(now),
  };

  bids.push(bid);

  return toAuctionView(auction, now);
}

function settleAuction(auctionId, nowOverride) {
  const now = getNowDate(nowOverride);
  const auction = getAuctionOrThrow(auctionId);
  const status = computeAuctionStatus(auction, now);

  if (status !== AUCTION_STATUS.ENDED) {
    throw new ValidationError("Only ENDED auctions can be settled");
  }

  const bids = getBidsForAuction(auctionId);
  const highestBid = getHighestBid(bids);

  if (!highestBid) {
    auction.settled = true;

    return {
      auction: toAuctionView(auction, now),
      winner: null,
      winningBid: null,
    };
  }

  const escrow = store.auctionEscrows.get(auctionId);

  if (!escrow || escrow.wallet !== highestBid.bidder || escrow.amount < highestBid.amount) {
    throw new ValidationError("Unable to settle auction due to invalid escrow state");
  }

  const winnerWallet = getOrCreateWallet(highestBid.bidder);
  const sellerWallet = getOrCreateWallet(auction.seller);

  winnerWallet.escrowed = Math.max(0, winnerWallet.escrowed - highestBid.amount);
  winnerWallet.balance -= highestBid.amount;
  sellerWallet.balance += highestBid.amount;

  store.auctionEscrows.delete(auctionId);
  auction.settled = true;

  return {
    auction: toAuctionView(auction, now),
    winner: highestBid.bidder,
    winningBid: highestBid.amount,
  };
}

function cancelAuction(auctionId, nowOverride) {
  const now = getNowDate(nowOverride);
  const auction = getAuctionOrThrow(auctionId);
  const status = computeAuctionStatus(auction, now);

  if (status !== AUCTION_STATUS.UPCOMING) {
    throw new ValidationError("Only UPCOMING auctions can be cancelled");
  }

  auction.cancelled = true;

  return toAuctionView(auction, now);
}

function getAuctionBids(auctionId) {
  getAuctionOrThrow(auctionId);

  return [...getBidsForAuction(auctionId)]
    .sort((left, right) => left.placedAt.localeCompare(right.placedAt))
    .map((bid) => ({
      bidder: bid.bidder,
      amount: bid.amount,
      placedAt: bid.placedAt,
    }));
}

module.exports = {
  cancelAuction,
  createAuction,
  getAuction,
  getAuctionBids,
  listAuctions,
  placeBid,
  settleAuction,
};
