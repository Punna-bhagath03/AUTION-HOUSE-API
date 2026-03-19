const walletService = require("../services/wallet.service");

function deposit(req, res, next) {
  try {
    const { wallet, amount } = req.body;
    const result = walletService.deposit(wallet, amount);

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

function getBalance(req, res, next) {
  try {
    const { wallet } = req.params;
    const result = walletService.getBalance(wallet);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  deposit,
  getBalance,
};
