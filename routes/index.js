const router = require("express").Router();
const scrapeBlogs = require("./scraperRoutes.js");

router.use("/blogData", scrapeBlogs);

module.exports = router;
