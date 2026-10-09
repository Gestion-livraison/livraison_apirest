const express = require("express")
const all_sidebar_items_routes = require("./sidebar_items.routes")
const all_sidebar_items_router = express.Router()

all_sidebar_items_router.use("/", all_sidebar_items_routes)

module.exports = all_sidebar_items_router