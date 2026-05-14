const { send } = require("../../utility/apiResponse");
const service = require("./services");

module.exports = {
  create: async (req, res) => {
    
    const resp = await service.create(req.body);
    send(resp, res);
  },

  // changePassword: async (req, res)=> {
  //     const {oldPassword, newPassword} = req.body;
  //     const userId = req.params.id;
  //     const resp = await service.changePassword(userId, oldPassword, newPassword);
  //     send(resp, res)
  // },

  fetchall: async (req, res) => {
    const resp = await service.fetchAll();
    send(resp, res);
  },
  update: async (req, res) => {
    const resp = await service.update(req.params.id, req.body);
    send(resp, res);
  },
  fetchById: async (req, res) => {
    const resp = await service.fetchById(req.params.id);
    send(resp, res);
  },
  // ACTIVATE / DEACTIVATE
  updateStatus: async (req, res) => {
    const resp = await service.updateStatus(req.params.id, req.body);

    send(resp, res);
  },
  // changePassword:async(req,res)=>{
  //    const {oldPassword,newPassword} = req.body;

  //       const userId =
  //           req.params.id;

  //       const resp =
  //           await service.changePassword(
  //               userId,
  //               oldPassword,
  //               newPassword
  //           );

  //       send(resp, res);
  // },

  delete: async (req, res) => {
    const resp = await service.delete(req.params.id);
    send(resp, res);
  },
};
