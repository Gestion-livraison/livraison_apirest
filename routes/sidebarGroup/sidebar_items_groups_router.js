const express = require("express")
const sidebar_item_groups_router = express.Router()

const sidebar_items_group = require("./sidebar_items_routes.routes")

sidebar_item_groups_router.use("/", sidebar_items_group)

module.exports = sidebar_item_groups_router
