const router = require("express").Router();
const controller = require("../controllers/website.controller");

router.get("/", controller.getPublishingWebsites);

module.exports = router;
