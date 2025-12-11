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

      const mapped = posts.map(post => ({
        title: post.title.rendered,
        date: new Date(post.date),
        category:
          post._embedded?.["wp:term"]?.[0]?.[0]?.name || "Uncategorized"
      }));

      allPosts.push(...mapped);
    }

    console.log(`Total posts fetched from API: ${allPosts.length}`);

    let savedCount = 0;

    for (const blog of allPosts) {
      const exists = await Blog.findOne({
        title: blog.title,
        date: blog.date
      });

      if (!exists) {
        await Blog.create(blog);
        savedCount++;
      }
    }

    return res.status(200).json({
      message: `Saved ${savedCount} new blogs.`,
      totalFetched: allPosts.length,
      newBlogs: savedCount
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Scraping failed", error });
  }
};




// const puppeteer = require("puppeteer");
// const Blog = require("../model/blog");

// const scrapeBlogs = async (req, res) => {
//   try {
//     const apiURL = "https://visioninfotech.net/wp-json/wp/v2/posts?per_page=100&_embed";

//     const browser = await puppeteer.launch({ headless: true });
//     const page = await browser.newPage();

//     await page.goto("https://visioninfotech.net/blog/", { waitUntil: "networkidle2" });

//     const blogs = await page.evaluate(async (apiURL) => {
//       const res = await fetch(apiURL);
//       const posts = await res.json();

//       return posts.map(post => {
//         return {
//           title: post.title.rendered,
//           date: new Date(post.date),
//           category:
//             post._embedded?.["wp:term"]?.[0]?.[0]?.name || "Uncategorized"
//         };
//       });
//     }, apiURL);

//     await browser.close();

//     let savedCount = 0;

//     for (const blog of blogs) {
//       const exists = await Blog.findOne({
//         title: blog.title,
//         date: blog.date
//       });

//       if (!exists) {
//         await Blog.create(blog);
//         savedCount++;
//       }
//     }

//     res.status(200).json({
//       message: `Saved ${savedCount} new blogs.`,
//       totalFetched: blogs.length,
//       newBlogs: savedCount
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({ message: "Scraping failed", error });
//   }
// };

// module.exports = { scrapeBlogs };



module.exports = { scrapeBlogs };
