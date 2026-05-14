const router = require("express").Router();
const controller = require("./controllers");

// Master dashboard endpoint

// Optional drilldown endpoints (useful for tables/pages)
router.get("/dashboard/dashboard-summary",controller.getDashboardSummary);
router.get("/dashboard/monthly-trend", controller.getMonthlyIncomeExpense);
router.get("/dashboard/expense-distribution", controller.getExpenseDistribution);
router.get("/dashboard/income-distribution", controller.getIncomeDistribution);
router.get("/dashboard/recent-transactions", controller.getRecentTransactions);
router.get("/dashboard/pending-payments", controller.getPendingPayments);




module.exports = router;
