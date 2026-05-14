const { Pool } = require("pg");
const { TRANSACTION_OPERATIONS } = require('../utility/constants');

class DBconn {
    pool = undefined;

    static async init() {
        try {
            this.pool = new Pool({
                host: 'localhost',
                user: 'postgres',
                // password: 'pl,IJN[;.951',
                password: 'root', 
                max: 10,
                idleTimeoutMillis: 30000,
                connectionTimeoutMillis: 2000,
                database: "task_management"
            });
            const result = await this.pool.query('SELECT \'brianc\' as name');
            console.log(result != null ? "Database initiated successfully" : ""); // brianc
        } catch (error) {
            console.error("Error initializing database:", error);
        }
    }

    static getConnection() {
        if (!this.pool) {
            this.init();
        }
        return this.pool;
    }

    static buildQuery(query, params = null, tInstance = null) {
        let queryParameters = [];
        if (params != null) {
            queryParameters = Array.isArray(params)
                ? params
                : Object.values(params);
        }
        const queryInstance = tInstance || this.pool;
        console.log(query, queryParameters);
        return queryInstance.query(query, queryParameters);
    }

    static async initiateTransaction() {
        try {
            const transactionClient = await this.pool.connect(); // Obtain transaction client
            await transactionClient.query("BEGIN");
            return transactionClient; // Return it for transaction usage
        } catch (error) {
            console.error("Error initiating transaction:", error);
            throw new Error("Failed to initiate transaction");
        }
    }

    static async transaction(state, transactionInstance) {
        if (!transactionInstance) {
            throw new Error("Transaction instance is required");
        }

        let transactionId = null;

        try {
            switch (state) {
                case TRANSACTION_OPERATIONS.START:
                    await transactionInstance.query("BEGIN");
                    const { rows: [{ txid_current: id }] } = await transactionInstance.query("SELECT txid_current()");
                    transactionId = id;
                    break;

                case TRANSACTION_OPERATIONS.COMMIT:
                    await transactionInstance.query("COMMIT");
                    transactionInstance.release();
                    break;

                case TRANSACTION_OPERATIONS.ROLLBACK:
                    await transactionInstance.query("ROLLBACK");
                    transactionInstance.release();
                    break;

                default:
                    throw new Error("Invalid transaction state");
            }
        } catch (error) {
            console.error("Error in transaction:", error);
            throw error;
        }

        return transactionId;
    }
}

module.exports = DBconn;