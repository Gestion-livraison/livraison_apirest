const express = require("express")
const profil_sidebar_router = express.Router()

const profil_sidebar_group = require("./profil_sidebar.routes")

profil_sidebar_router.use("/", profil_sidebar_group)

module.exports = profil_sidebar_router
