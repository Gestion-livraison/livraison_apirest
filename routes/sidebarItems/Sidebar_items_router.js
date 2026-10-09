const express = require("express")
const sidebar_item_router = express.Router()

const sidebar_items_group = require("./Sidebar_items.routes")

sidebar_item_router.use("/", sidebar_items_group)

module.exports = sidebar_item_router
