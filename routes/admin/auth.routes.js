const express = require('express')
const user_controller = require('../../controllers/admin/login.controller')
const user_routes = express.Router()
user_routes.post('/login', user_controller.login)
user_routes.post('/changer_mot_de_passe', user_controller.changerMotDePasse)
module.exports = user_routes
