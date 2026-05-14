const { send } = require("../../utility/apiResponse");
const service = require("./services");

module.exports = {

    create: async (req, res) => {
        const resp = await service.create({
            ...req.body,
            created_by: req.body.created_by ?? req.user?.id,
        });

        send(resp, res);
    },

    fetchall: async (req, res) => {

        const resp = await service.fetchAll(req.query);

        send(resp, res);
    },

    fetchById: async (req, res) => {

        const resp = await service.fetchById(
            req.params.id
        );

        send(resp, res);
    },

    update: async (req, res) => {

        const resp = await service.update(
            req.params.id,
            req.body
        );

        send(resp, res);
    },

    delete: async (req, res) => {

        const resp = await service.delete(
            req.params.id
        );

        send(resp, res);
    },

    assignMembers: async (req, res) => {

        const resp = await service.assignMembers(
            req.params.id,
            req.body.user_ids
        );

        send(resp, res);
    }

};