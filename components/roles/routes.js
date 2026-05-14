const router = require("express").Router();
const controller = require("./controllers");



router.get("/", controller.fetchall);
router.get("/:id", controller.fetchById);
router.post("/", controller.create);
router.put("/update/:id", controller.update);
router.delete("/:id", controller.delete);

module.exports = router;/** update, delete */
