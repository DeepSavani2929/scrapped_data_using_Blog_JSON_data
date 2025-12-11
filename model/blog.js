const mongoose = require("mongoose");
const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },

  date: {
    type: Date,
    required: true,
  },

  category: {
    type: String,
    required: true,
  },
});

const blog = mongoose.model("scrappedData", blogSchema);
module.exports = blog;
