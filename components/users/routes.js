const router = require("express").Router();
const controller = require("./controllers");


router.get("/", controller.fetchall);
router.get("/:id", controller.fetchById);

router.post("/", controller.create);
router.put("/update/:id", controller.update);

// ACTIVATE / DEACTIVATE USER
router.put("/status/:id", controller.updateStatus);
router.delete("/:id", controller.delete);
// router.put("/change/password/:id",  controller.changePassword)

module.exports = router;/** update, delete */
