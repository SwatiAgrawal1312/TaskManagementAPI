const { send } = require("../../utility/apiResponse");
const service = require("./services");

module.exports = {

  
  getDashboardSummary: async (req, res) => {
    const { startDate, endDate } = req.query;
    const resp = await service.getDashboardSummary({ startDate, endDate });
    send(resp, res);
  },
  getMonthlyIncomeExpense: async (req, res) => {
    const { startDate, endDate } = req.query;
    const resp = await service.getMonthlyIncomeExpense({ startDate, endDate });
    send(resp, res);
  },
  getExpenseDistribution: async (req, res) => {
    const { startDate, endDate } = req.query;
    const resp = await service.getExpenseDistribution({ startDate, endDate });
    send(resp, res);
  },
  getIncomeDistribution: async (req, res) => {
    const { startDate, endDate } = req.query;
    const resp = await service.getIncomeDistribution({ startDate, endDate });
    send(resp, res);
  },
  getRecentTransactions: async (req, res) => {
    const { startDate, endDate } = req.query;
    const resp = await service.getRecentTransactions({ startDate, endDate });
    send(resp, res);
  },
  getPendingPayments: async (req, res) => {
    const { startDate, endDate } = req.query;
    const resp = await service.getPendingPayments({ startDate, endDate });
    send(resp, res);
  },
};
