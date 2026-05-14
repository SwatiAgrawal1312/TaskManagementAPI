const db = require("../../db");
const { ERROR_CODE } = require("../../utility/constants");


/**
 * Builds date filter for a given SQL timestamp column.
 * Example: buildDateFilter("o.createdat", {startDate, endDate}, values)
 */
function buildDateFilter(column, { startDate, endDate }, values) {
  let clause = "";
  if (startDate) {
    values.push(startDate);
    clause += ` AND ${column} >= $${values.length}`;
  }
  if (endDate) {
    values.push(endDate);
    clause += ` AND ${column} <= $${values.length}`;
  }
  return clause;
}

module.exports = {
  /**
   * MASTER DASHBOARD API
   * Returns: cards + charts + tables in one response
   */

  // ---- Optional drilldown APIs ----

  getDashboardSummary: async ({ startDate, endDate }) => {
    try {
      const values = [];

      // 🔹 Date filter builder
      const buildDateFilter = (column) => {
        let clause = '';
        if (startDate) {
          values.push(startDate);
          clause += ` AND ${column} >= $${values.length}`;
        }
        if (endDate) {
          values.push(endDate);
          clause += ` AND ${column} <= ($${values.length}::date + INTERVAL '1 day')`;
        }
        return clause;
      };

      const incomeClause = buildDateFilter("i.created_at");
      const expenseClause = buildDateFilter("e.created_at");

      // ================================
      // KPI QUERY
      // ================================
      const sql = `
      SELECT

        -- 💰 Total Income
        (SELECT COALESCE(SUM(i.total_received_amount), 0)
         FROM incomes i
         WHERE 1=1 ${incomeClause}) AS total_income,

        -- 💸 Total Expense
        (SELECT COALESCE(SUM(e.total_paid_amount), 0)
         FROM expenses e
         WHERE 1=1 ${expenseClause}) AS total_expense,

        -- 📥 Total Receivable (Pending income)
        (SELECT COALESCE(SUM(i.total_received_amount), 0)
         FROM incomes i
         WHERE i.payment_status = 'UNPAID'
         ${incomeClause}) AS total_receivable,

        -- 📤 Total Payable (Pending expense)
        (SELECT COALESCE(SUM(e.total_paid_amount), 0)
         FROM expenses e
         WHERE e.payment_status = 'UNPAID'
         ${expenseClause}) AS total_payable,

        -- 🧾 GST Collected (on income)
        (SELECT COALESCE(SUM(i.gst_amount), 0)
         FROM incomes i
         WHERE i.payment_status = 'PAID'
         ${incomeClause}) AS gst_collected,

        -- 🧾 GST Paid (on expense)
        (SELECT COALESCE(SUM(e.gst_amount), 0)
         FROM expenses e
         WHERE e.payment_status = 'PAID'
         ${expenseClause}) AS gst_paid,

        (SELECT COALESCE(SUM(e.gst_amount), 0)
         FROM expenses e
         WHERE e.payment_status = 'UNPAID'
         ${expenseClause}) AS gst_unpaid_expense,

        (SELECT COALESCE(SUM(i.gst_amount), 0)
         FROM incomes i
         WHERE i.payment_status = 'UNPAID'
         ${incomeClause}) AS gst_unpaid_income
    `;

      const { rows } = await db.buildQuery(sql, values);
      const r = rows[0];

      // ================================
      // FINAL RESPONSE
      // ================================
      return {
        total_income: Number(r.total_income),
        total_expense: Number(r.total_expense),
        net_balance: Number(r.total_income) - Number(r.total_expense),

        total_receivable: Number(r.total_receivable),
        total_payable: Number(r.total_payable),

        gst_collected: Number(r.gst_collected),
        gst_paid: Number(r.gst_paid),
        gst_unpaid_income: Number(r.gst_unpaid_income),
        gst_unpaid_expense: Number(r.gst_unpaid_expense),

        net_gst: Number(r.gst_collected) - Number(r.gst_paid)
      };

    } catch (err) {
      console.error(err);
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
  },

  getMonthlyIncomeExpense: async ({ startDate, endDate }) => {
    try {
      const values = [];

      const buildDateFilter = (column) => {
        let clause = '';
        if (startDate) {
          values.push(startDate);
          clause += ` AND ${column} >= $${values.length}`;
        }
        if (endDate) {
          values.push(endDate);
          clause += ` AND ${column} <= ($${values.length}::date + INTERVAL '1 day')`;
        }
        return clause;
      };

      const incomeClause = buildDateFilter("i.created_at");
      const expenseClause = buildDateFilter("e.created_at");

      // ================================
      // FULL YEAR MONTH SERIES (Jan–Dec)
      // ================================
      const sql = `
      WITH months AS (
        SELECT generate_series(
          date_trunc('year', CURRENT_DATE),
          date_trunc('year', CURRENT_DATE) + interval '11 months',
          interval '1 month'
        ) AS month
      ),

      income_data AS (
        SELECT 
          date_trunc('month', i.created_at) AS month,
          SUM(i.total_received_amount) AS total_income
        FROM incomes i
        WHERE 1=1 ${incomeClause}
        GROUP BY 1
      ),

      expense_data AS (
        SELECT 
          date_trunc('month', e.created_at) AS month,
          SUM(e.total_paid_amount) AS total_expense
        FROM expenses e
        WHERE 1=1 ${expenseClause}
        GROUP BY 1
      )

      SELECT 
        TO_CHAR(m.month, 'Mon') AS month,
        COALESCE(i.total_income, 0) AS income,
        COALESCE(e.total_expense, 0) AS expense

      FROM months m
      LEFT JOIN income_data i ON m.month = i.month
      LEFT JOIN expense_data e ON m.month = e.month
      ORDER BY m.month;
    `;

      const { rows } = await db.buildQuery(sql, values);

      return rows.map(r => ({
        month: r.month,
        income: Number(r.income),
        expense: Number(r.expense)
      }));

    } catch (err) {
      console.error(err);
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
  },

  getExpenseDistribution: async ({ startDate, endDate }) => {
    try {
      const values = [];

      const buildDateFilter = (column) => {
        let clause = '';
        if (startDate) {
          values.push(startDate);
          clause += ` AND ${column} >= $${values.length}`;
        }
        if (endDate) {
          values.push(endDate);
          clause += ` AND ${column} <= ($${values.length}::date + INTERVAL '1 day')`;
        }
        return clause;
      };

      const expenseClause = buildDateFilter("e.created_at");

      const sql = `
      SELECT 
        ec.name AS category,
        COALESCE(SUM(e.total_paid_amount), 0) AS total_amount

      FROM expenses e
      LEFT JOIN expense_categories ec 
        ON e.category_id = ec.id

      WHERE 1=1 ${expenseClause}
      GROUP BY ec.name
      ORDER BY total_amount DESC;
    `;

      const { rows } = await db.buildQuery(sql, values);

      return rows.map(r => ({
        name: r.category || 'Others',
        y: Number(r.total_amount)
      }));

    } catch (err) {
      console.error(err);
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
  },

  getIncomeDistribution: async ({ startDate, endDate }) => {
    try {
      const values = [];

      const buildDateFilter = (column) => {
        let clause = '';
        if (startDate) {
          values.push(startDate);
          clause += ` AND ${column} >= $${values.length}`;
        }
        if (endDate) {
          values.push(endDate);
          clause += ` AND ${column} <= ($${values.length}::date + INTERVAL '1 day')`;
        }
        return clause;
      };

      const incomeClause = buildDateFilter("i.created_at");

      const sql = `
      SELECT 
        ic.name AS category,
        COALESCE(SUM(i.total_received_amount), 0) AS total_amount

      FROM incomes i
      LEFT JOIN income_categories ic 
        ON i.category_id = ic.id

      WHERE 1=1 ${incomeClause}
      GROUP BY ic.name
      ORDER BY total_amount DESC;
    `;

      const { rows } = await db.buildQuery(sql, values);

      return rows.map(r => ({
        name: r.category || 'Others',
        y: Number(r.total_amount)
      }));

    } catch (err) {
      console.error(err);
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
  },
  getRecentTransactions: async ({ startDate, endDate, limit = 10 }) => {
    try {
      const values = [];

      const buildDateFilter = (column) => {
        let clause = '';
        if (startDate) {
          values.push(startDate);
          clause += ` AND ${column} >= $${values.length}`;
        }
        if (endDate) {
          values.push(endDate);
          clause += ` AND ${column} <=($${values.length}::date + INTERVAL '1 day')`;
        }
        return clause;
      };

      const incomeClause = buildDateFilter("i.created_at");
      const expenseClause = buildDateFilter("e.created_at");

      // ================================
      // UNION QUERY (Income + Expense)
      // ================================
      const sql = `
        SELECT 
          i.created_at AS date,
         COALESCE(i.total_received_amount, 0) AS amount,
          'income' AS type
        FROM incomes i
        WHERE 1=1 ${incomeClause}

        UNION ALL

        SELECT 
          e.created_at AS date,
          COALESCE(e.total_paid_amount, 0) AS amount,
          'expense' AS type
        FROM expenses e
        WHERE 1=1 ${expenseClause}

        ORDER BY date DESC
        LIMIT ${limit};
      `;

      const { rows } = await db.buildQuery(sql, values);

      return rows.map(r => ({
        date: r.date,
        name: r.name || 'Transaction',
        amount: Number(r.amount),
        type: r.type
      }));

    } catch (err) {
      console.error(err);
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }

  },
  getPendingPayments: async ({ startDate, endDate, limit = 10 }) => {
    try {
      const values = [];

      const buildDateFilter = (column) => {
        let clause = '';
        if (startDate) {
          values.push(startDate);
          clause += ` AND ${column} >= $${values.length}`;
        }
        if (endDate) {
          values.push(endDate);
          clause += ` AND ${column} <= ($${values.length}::date + INTERVAL '1 day')`;
        }
        return clause;
      };

      const incomeClause = buildDateFilter("i.created_at");
      const expenseClause = buildDateFilter("e.created_at");

      // ================================
      // PENDING PAYMENTS QUERY
      // ================================
      const sql = `
      -- 📥 Receivables (Unpaid Income)
      SELECT 
        i.created_at AS date,
        COALESCE(i.total_received_amount, 0) AS amount,
        'receivable' AS type
      FROM incomes i
      WHERE i.payment_status = 'UNPAID'
      ${incomeClause}

      UNION ALL

      -- 📤 Payables (Unpaid Expense)
      SELECT 
        e.created_at AS date,
        COALESCE(e.total_paid_amount, 0) AS amount,
        'payable' AS type
      FROM expenses e
      WHERE e.payment_status = 'UNPAID'
      ${expenseClause}

      ORDER BY date ASC
      LIMIT ${limit};
    `;

      const { rows } = await db.buildQuery(sql, values);

      return rows.map(r => ({
        date: r.date,
        name: r.name || 'Pending Transaction',
        amount: Number(r.amount),
        type: r.type
      }));

    } catch (err) {
      console.error(err);
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
  }
}