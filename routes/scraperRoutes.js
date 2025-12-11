const router = require("express").Router();
const { scrapeBlogs } = require("../controllers/scraper");

router.post("/scrappedBlogData", scrapeBlogs);

module.exports = router;
