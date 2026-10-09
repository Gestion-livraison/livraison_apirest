const express = require("express");
const sidebar_items_controller = require("../../../controllers/sidebarItems/sidebar_items_controller");
const sidebar_items_routes = express.Router();

/**
 * Une route qui permet de lister tous les profils
 *@method GET
 * @url /profil/all/
 */
sidebar_items_routes.get("/fetch_all", sidebar_items_controller.findAll);
sidebar_items_routes.get("/find/one_item/:ID_ITEM", sidebar_items_controller.findOneProfil);


module.exports = sidebar_items_routes;
