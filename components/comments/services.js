const db = require("../../db");
const { ERROR_CODE } = require("../../utility/constants");

module.exports = {

    // CREATE ROLE
    create: async (payload) => {

        try {

            const {task_id,user_id,comment_text} = payload;

            const result = await db.buildQuery(
                `
                INSERT INTO task_comments (task_id, user_id, comment_text)
                VALUES ($1, $2, $3)
                RETURNING *
                `,
                [task_id, user_id, comment_text]
            );

            return {
                success: true,
                message: "Comment created successfully",
                data: result.rows[0]
            };

        } catch (error) {

            throw error;
        }
    },

    // FETCH ALL COMMENTS (optional task_id query)
    fetchAll: async (query = {}) => {

        try {

            const taskId = query.task_id;
            const params = [];
            let sql = `
                SELECT tc.*, u.name AS user_name
                FROM task_comments tc
                LEFT JOIN users u ON u.id = tc.user_id
            `;
            if (taskId) {
                params.push(taskId);
                sql += ` WHERE tc.task_id = $${params.length}`;
            }
            sql += ` ORDER BY tc.id ASC`;

            const result = await db.buildQuery(sql, params);

            return {
                success: true,
                data: result.rows
            };

        } catch (error) {

            throw error;
        }
    },

    // FETCH COMMENT BY ID
    fetchById: async (id) => {

        try {

            const result = await db.buildQuery(
                `
                SELECT *
                FROM task_comments
                WHERE id = $1
                `,
                [id]
            );

            if (result.rows.length === 0) {
                throw new Error("Comment not found");
            }

            return {
                success: true,
                data: result.rows[0]
            };

        } catch (error) {

            throw error;
        }
    },

    // UPDATE COMMENT
   update: async (id, payload) => {
    try {

        // 1. Get existing comment
        const existing = await db.buildQuery(
            `
            SELECT * FROM task_comments
            WHERE id = $1
            `,
            [id]
        );

        if (existing.rows.length === 0) {
            throw new Error("Comment not found");
        }

        const current = existing.rows[0];

        // 2. Merge old + new values
        const task_id = payload.task_id ?? current.task_id;
        const user_id = payload.user_id ?? current.user_id;
        const comment_text = payload.comment_text ?? current.comment_text;

        // 3. Update query
        const result = await db.buildQuery(
            `
            UPDATE task_comments
            SET task_id = $1,
                user_id = $2,
                comment_text = $3
            WHERE id = $4
            RETURNING *
            `,
            [task_id, user_id, comment_text, id]
        );

        return {
            success: true,
            message: "Comment updated successfully",
            data: result.rows[0]
        };

    } catch (error) {
        throw error;
    }
},
    // DELETE COMMENT
    delete: async (id) => {

        try {

            const result = await db.buildQuery(
                `
                DELETE FROM task_comments
                WHERE id = $1
                RETURNING *
                `,
                [id]
            );

            if (result.rows.length === 0) {
                throw new Error("Comment not found");
            }

            return {
                success: true,
                message: "Comment deleted successfully"
            };

        } catch (error) {

            // FOREIGN KEY ERROR
            if (error.code === "23503") {

                throw new Error(
                    "Cannot delete comment because users are assigned to it"
                );
            }

            throw error;
        }
    }
};