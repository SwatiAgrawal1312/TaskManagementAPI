const db = require("../../db");
const { ERROR_CODE } = require("../../utility/constants");
const queryBuilder = require("../../utility/queryBuilder");

module.exports = {

    // CREATE TASK
    create: async (payload,user) => {
        try {
            const rid = Number(user.role_id);
            if (!user || (rid !== 1 && rid !== 2)) {
                return new Error(String(ERROR_CODE.NOT_ALLOWED));
            }

            const taskPayload = {
                project_id: payload.project_id,
                assigned_to: payload.assigned_to,
                title: payload.title,
                description: payload.description,
                priority: payload.priority ,
                status: payload.status,
                due_date: payload.due_date,
                created_by: user.id
            };

            const queryObject = await queryBuilder.insert(taskPayload, "tasks");

            const {
                rows: [task]
            } = await db.buildQuery(queryObject.query, queryObject.values);

            return {
                success: true,
                message: "Task created successfully",
                data: task
            };

        } catch (err) {
            console.log(err);
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },


    // FETCH ALL TASKS
    fetchAll: async () => {
        try {

            const { rows } = await db.buildQuery(`
                SELECT 
                    t.*,
                    p.name AS project_name,
                    u1.name AS assigned_to_name,
                    u2.name AS created_by_name
                FROM tasks t
                LEFT JOIN projects p ON p.id = t.project_id
                LEFT JOIN users u1 ON u1.id = t.assigned_to
                LEFT JOIN users u2 ON u2.id = t.created_by
                ORDER BY t.id DESC
            `);

            return rows;

        } catch (err) {
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },


    // FETCH TASK BY ID
    fetchById: async (Id) => {
        try {

            const { rows: [task] } = await db.buildQuery(`
                SELECT 
                    t.*,
                    p.name AS project_name,
                    u1.name AS assigned_to_name,
                    u2.name AS created_by_name
                FROM tasks t
                LEFT JOIN projects p ON p.id = t.project_id
                LEFT JOIN users u1 ON u1.id = t.assigned_to
                LEFT JOIN users u2 ON u2.id = t.created_by
                WHERE t.id = $1
            `, { Id });

            if (!task) {
                return new Error(ERROR_CODE.NOT_FOUND);
            }

            return task;

        } catch (err) {
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },


    // UPDATE TASK
    update: async (id, payload) => {
        try {
             


            const taskPayload = {
                project_id: payload.project_id,
                assigned_to: payload.assigned_to,
                title: payload.title,
                description: payload.description,
                priority: payload.priority,
                status: payload.status,
                due_date: payload.due_date
            };

            const whereClause = { id };

            const queryObject = await queryBuilder.update(
                taskPayload,
                "tasks",
                whereClause
            );

            const { rowCount } = await db.buildQuery(
                queryObject.query,
                queryObject.values
            );

            if (rowCount === 0) {
                return new Error(ERROR_CODE.NOT_FOUND);
            }

            return {
                success: true,
                message: "Task updated successfully",
                updatedCount: rowCount
            };

        } catch (err) {
            console.log(err);
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },


    // DELETE TASK
    delete: async (Id) => {
        try {

            const { rowCount } = await db.buildQuery(`
                DELETE FROM tasks
                WHERE id = $1
            `, { Id });

            if (rowCount === 0) {
                return new Error(ERROR_CODE.NOT_FOUND);
            }

            return {
                success: true,
                message: "Task deleted successfully",
                deletedCount: rowCount
            };

        } catch (err) {
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    }

};