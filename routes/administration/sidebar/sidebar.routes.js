const express = require("express");
const sidebar_items_controller = require("../../../controllers/sidebar/sidebar_items.controller");
// const sidebar_items_controller = require("../../../controllers/administration/sidebar/sidebar_items.controller");
const sidebar_items_routes = express.Router();

/**
 * Une route qui permet de creer un groupe des items
 *@method POST
 * @url /sidebar_items/create_groupe/
 */
sidebar_items_routes.post("/create_groupe", sidebar_items_controller.createSidebarItemGroup);

/**
 * Une route qui permet de lister tous les profils
 *@method GET
 * @url /sidebar_items/all/
 */
sidebar_items_routes.get("/fetch_all", sidebar_items_controller.findAll);

/**
 * Une route qui permet de lister tous les profils
 *@method GET
 * @url /sidebar_items/all/
 */
sidebar_items_routes.get("/fetch_all_items", sidebar_items_controller.findAllItems);

/**
 * Une route qui permet de supprimer un groupe item
 *@method POST
 * @url /sidebar_items/delete/
 */
sidebar_items_routes.post("/delete", sidebar_items_controller.deleteItems);

/**
 * Une route qui permet de recuperer un groupe item via son id
 *@method GET
 * @url /sidebar_items/find/one/4
 */
sidebar_items_routes.get("/find/one/:ID_ITEM_GROUP", sidebar_items_controller.findOneItemGroup);

/**
 * Une route qui permet de mettre à jour via l'id
 *@method PUT
 * @url /sidebar_items/edit/4
 */
sidebar_items_routes.put("/edit/:ID_ITEM_GROUP", sidebar_items_controller.updateSidebarItemGroup);

/**
 * Une route qui permet de creer l'item d'un groupe
 *@method POST
 * @url /sidebar_items/create_item/
 */
 sidebar_items_routes.post("/create_item", sidebar_items_controller.createSidebarItem);
 /**
 * Une route qui permet de creer l'item hors groupe
 *@method POST
 * @url /sidebar_items/createItem/
 */
 
 sidebar_items_routes.post("/createItem", sidebar_items_controller.createItem);
 /**
 * Une route qui permet de supprimer un item
 *@method POST
 * @url /sidebar_items/del/items
 */
sidebar_items_routes.post("/del/items", sidebar_items_controller.deleteItemsSideBar);

/**
 * Une route qui permet de mettre à jour via l'id
 *@method PUT
 * @url /sidebar_items/edit/item/4
 */
 sidebar_items_routes.put("/edit/item/:ID_ITEM", sidebar_items_controller.updateSidebarItem);
 
 /**
 * Une route qui permet de mettre à jour via l'id
 *@method PUT
 * @url /sidebar_items/edit/4
 */
 sidebar_items_routes.put("/update/:ID_ITEM", sidebar_items_controller.updateItem);
 /**
 * Une route qui permet de recuperer un groupe item via son id
 *@method GET
 * @url /sidebar_items/find/one_item/4
 */
sidebar_items_routes.get("/find/one_item/:ID_ITEM", sidebar_items_controller.findOneItem);

module.exports = sidebar_items_routes;
