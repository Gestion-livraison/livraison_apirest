const express = require("express")
const type_type_produit_controller = require("../../controllers/admin/type_produits.controller")
const typeproduit_routes = express.Router()

typeproduit_routes.get("/", type_type_produit_controller.findAlltypeproduit)
typeproduit_routes.post("/create", type_type_produit_controller.createTypeproduits)
typeproduit_routes.put("/update/:ID_PRODUITS", type_type_produit_controller.updatetypeproduits)
typeproduit_routes.post("/delete", type_type_produit_controller.deleteitems)

module.exports = typeproduit_routes
