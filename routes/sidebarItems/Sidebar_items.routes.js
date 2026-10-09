const express = require("express")
const sidebar_items_controller = require("../../controllers/admin/sidebar_items_controller")
const sidebar_items_routes = express.Router()

/**
 * Une route qui permet de creer un element
 *@method POST
 * @url //
 */

sidebar_items_routes.post("/create", sidebar_items_controller.createSidebarItem)

/**
 * Une route qui permet de recuperer les elemnt
 *@method GET
 * @url //
 */
sidebar_items_routes.get("/all", sidebar_items_controller.findAllSidebarItems)

sidebar_items_routes.get("/get", sidebar_items_controller.findAllSidebarItemsNUll)

/**
 * Une route qui permet de recuperer un elemnt via id
 *@method GET ONE
 * @url //
 */
sidebar_items_routes.get("/get/:ID_ITEM_GROUP", sidebar_items_controller.findOneSidebarItems)

/**
 * Une route qui permet de suprimer un element via id
 *@method DELETE
 * @url //
 */

sidebar_items_routes.post("/detele_psr_poste", sidebar_items_controller.deleteSidebarItems)

/**
 * Une route qui permet de mettre à jour via son id
 *@method PUT
 * @url /$uri/
 */
sidebar_items_routes.put("/:ID_ITEM_GROUP", sidebar_items_controller.updateSidebarItems)

module.exports = sidebar_items_routes
