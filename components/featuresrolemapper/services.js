const db = require("../../db");
const { ERROR_CODE } = require("../../utility/constants");
const queryBuilder = require("../../utility/queryBuilder");

module.exports = {
     create: async (payload) => {
        try {
            const queryObject = await queryBuilder.insert(payload, 'feature_role_mapping');
            const { rows: [insertedId] } = await db.buildQuery(queryObject.query, queryObject.values);
            const result = {
                id: insertedId.id,
                ...payload
            };
    
            return result;
        } catch (err) {
            console.error(err);
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },
    fetchall: async () => {
        try {
            const { rows } = await db.buildQuery(`select * from feature_role_mapping`)
            return rows;
        } catch (err) {
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR)
        }
    },
    update: async (payload, id) => {
        try {
            const whereClause = { id }
            const queryObject = await queryBuilder.update(payload, "feature_role_mapping", whereClause)
            const { rowCount } = await db.buildQuery(queryObject.query, queryObject.values)
            return {
                ...payload, updatedCount: rowCount
            }
        } catch (err) {
            if(err.code == 23505) {
                return new Error(ERROR_CODE.DUPLICATE_RECORD)
            }
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR)
        }
    },
   fetchById: async (id) => {
        try {
            const { rows: [result] } = await db.buildQuery(`select * from feature_role_mapping where id = $1`, [id]);
            return result;
        } catch (err) {
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },
    delete: async (id) => {
        try {
            const { rowCount } = await db.buildQuery(`delete from feature_role_mapping where id = $1`, [id]);
            return { rowCount };
        } catch (err) {
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },
}
