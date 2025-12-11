const axios = require("axios");
const Blog = require("../model/blog");

const scrapeBlogs = async (req, res) => {
  try {
    const totalPages = 27;
    let allPosts = [];

    console.log("Fetching all pages...");

    for (let page = 1; page <= totalPages; page++) {
      const apiURL = `https://visioninfotech.net/wp-json/wp/v2/posts?per_page=20&page=${page}&_embed`;

      console.log(`Fetching page ${page}...`);

      const response = await axios.get(apiURL);
      const posts = response.data;

      if (!posts.length) break;

      const mapped = posts.map((post) => ({
        title: post.title.rendered,
        date: new Date(post.date),
        category:
          post._embedded?.["wp:term"]?.[0]?.[0]?.name || "Uncategorized",
      }));

      allPosts.push(...mapped);
    }

    console.log(`Total posts fetched from API: ${allPosts.length}`);

    let savedCount = 0;

    for (const blog of allPosts) {
      const exists = await Blog.findOne({
        title: blog.title,
        date: blog.date,
      });

      if (!exists) {
        await Blog.create(blog);
        savedCount++;
      }
    }

    return res.status(200).json({
      message: `Saved ${savedCount} new blogs.`,
      totalFetched: allPosts.length,
      newBlogs: savedCount,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Scraping failed", error });
  }
};

module.exports = { scrapeBlogs };
