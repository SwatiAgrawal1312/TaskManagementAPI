const db = require("../../db");

const {
    ERROR_CODE
} = require("../../utility/constants");

const queryBuilder = require("../../utility/queryBuilder");

module.exports = {

    // CREATE
    create: async (payload) => {

        try {

            const memberPayload = {
                project_id: payload.project_id,
                user_id: payload.user_id
            };

            const queryObject =
                await queryBuilder.insert(
                    memberPayload,
                    "project_members"
                );

            const { rows: [member] } =
                await db.buildQuery(
                    queryObject.query,
                    queryObject.values
                );

            return {
                success: true,
                message: "Project member added successfully",
                data: member
            };

        } catch (err) {

            if (err.code == 23505) {

                return new Error(
                    ERROR_CODE.DUPLICATE_RECORD
                );
            }

            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    },

    // FETCH ALL (optional filter: ?project_id=)
    fetchAll: async (query = {}) => {

        try {

            const params = [];
            let sql = `
                    SELECT
                        pm.*,
                        p.name AS project_name,
                        u.name AS user_name,
                        u.email
                    FROM project_members pm
                    LEFT JOIN projects p
                    ON p.id = pm.project_id
                    LEFT JOIN users u
                    ON u.id = pm.user_id
                    `;
            if (query.project_id != null && query.project_id !== '') {
                params.push(query.project_id);
                sql += ` WHERE pm.project_id = $${params.length}`;
            }
            sql += ` ORDER BY pm.id DESC`;

            const { rows } = await db.buildQuery(sql, params);

            return rows;

        } catch (err) {

            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    },

    // FETCH BY ID
    fetchById: async (Id) => {

        try {

            const { rows: [member] } =
                await db.buildQuery(
                    `
                    SELECT
                        pm.*,
                        p.name AS project_name,
                        u.name AS user_name,
                        u.email
                    FROM project_members pm
                    LEFT JOIN projects p
                    ON p.id = pm.project_id
                    LEFT JOIN users u
                    ON u.id = pm.user_id
                    WHERE pm.id = $1
                    `,
                    { Id }
                );

            if (!member) {

                return new Error(
                    ERROR_CODE.NOT_FOUND
                );
            }

            return member;

        } catch (err) {

            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    },

    // UPDATE
    update: async ( id,payload) => {

        try {

            const memberPayload = {
                project_id: payload.project_id,
                user_id: payload.user_id
            };

            const whereClause = { id };

            const queryObject =
                await queryBuilder.update(
                    memberPayload,
                    "project_members",
                    whereClause
                );

            const { rowCount } =
                await db.buildQuery(
                    queryObject.query,
                    queryObject.values
                );

            if (rowCount === 0) {

                return new Error(
                    ERROR_CODE.NOT_FOUND
                );
            }

            return {
                success: true,
                message: "Project member updated successfully",
                updatedCount: rowCount
            };

        } catch (err) {
             console.log(err);
            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    },

    // DELETE
    delete: async (Id) => {

        try {

            const { rowCount } =
                await db.buildQuery(
                    `
                    DELETE FROM project_members
                    WHERE id = $1
                    `,
                    { Id }
                );

            if (rowCount === 0) {

                return new Error(
                    ERROR_CODE.NOT_FOUND
                );
            }

            return {
                success: true,
                message: "Project member deleted successfully",
                deletedCount: rowCount
            };

        } catch (err) {

            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    }

};