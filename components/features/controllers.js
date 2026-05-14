const { send } = require("../../utility/apiResponse");
const service = require("./services");

module.exports = {
    create: async (req, res)=> {
        // console.log(req.body)
        const resp = await service.create(req.body);
        send(resp, res)
    },
    fetchall: async (req, res)=> {
        const resp = await service.fetchall();
        send(resp, res)
    },
    update: async (req, res)=> {
        const resp = await service.update(req.body, req.params.id);
        send(resp, res);
    }, 
    fetchById: async (req, res)=> {
        const resp = await service.fetchById(req.params.id);
        send(resp, res)
    },
    delete: async (req, res)=> {
        const resp = await service.delete(req.params.id);
        send(resp, res)
    }, 
}
