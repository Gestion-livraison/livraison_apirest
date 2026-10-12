const express = require("express")
const produit_controller = require("../../controllers/admin/produits.controller")
const produits_routes = express.Router()

produits_routes.get("/", produit_controller.findAllproduits)
produits_routes.post("/create", produit_controller.createproduits)
produits_routes.put("/update/:ID_PRODUITS", produit_controller.updateproduits)
produits_routes.post("/delete", produit_controller.deleteitems)

module.exports = produits_routes
