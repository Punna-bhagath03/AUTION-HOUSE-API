const store = require("../store");
const { toIsoString } = require("../utils/time");

function getWalletRecord(walletAddress) {
  return store.wallets.get(walletAddress) || null;
}

function getOrCreateWallet(walletAddress) {
  let wallet = store.wallets.get(walletAddress);

  if (!wallet) {
    wallet = {
      wallet: walletAddress,
      balance: 0,
      escrowed: 0,
    };

    store.wallets.set(walletAddress, wallet);
  }

  return wallet;
}

function deposit(walletAddress, amount) {
  const wallet = getOrCreateWallet(walletAddress);
  wallet.balance += amount;

  return {
    wallet: wallet.wallet,
    amount,
    balance: wallet.balance,
    createdAt: toIsoString(new Date()),
  };
}

function getBalance(walletAddress) {
  const wallet = getWalletRecord(walletAddress);

  if (!wallet) {
    return {
      wallet: walletAddress,
      balance: 0,
      escrowed: 0,
      available: 0,
    };
  }

  return {
    wallet: wallet.wallet,
    balance: wallet.balance,
    escrowed: wallet.escrowed,
    available: wallet.balance - wallet.escrowed,
  };
}

module.exports = {
  deposit,
  getBalance,
  getOrCreateWallet,
};
