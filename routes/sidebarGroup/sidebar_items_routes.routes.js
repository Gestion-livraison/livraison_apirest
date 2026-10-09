const express = require("express")
const sidebar_items_groups_controller = require("../../controllers/admin/sidebar_items_groups_controller")
const sidebar_items_groups_routes = express.Router()

/**
 * Une route qui permet de creer un element
 *@method POST
 * @url //
 */

sidebar_items_groups_routes.post("/create", sidebar_items_groups_controller.createSidebarItemGroup)

/**
 * Une route qui permet de recuperer les elemnt
 *@method GET
 * @url //
 */
sidebar_items_groups_routes.get("/all", sidebar_items_groups_controller.findAllSidebarItemsGroups)

/**
 * Une route qui permet de recuperer un elemnt via id
 *@method GET ONE
 * @url //
 */
sidebar_items_groups_routes.get("/:ID_ITEM_GROUP", sidebar_items_groups_controller.findOneSidebarItemsGroups)

/**
 * Une route qui permet de suprimer un element via id
 *@method DELETE
 * @url //
 */

sidebar_items_groups_routes.post("/detele_psr_poste", sidebar_items_groups_controller.deleteSidebarItemsGroups)

/**
 * Une route qui permet de mettre à jour via son id
 *@method PUT
 * @url /$uri/
 */
sidebar_items_groups_routes.put("/:PSR_AFFECTATION_ID", sidebar_items_groups_controller.updateSidebarItemsGroups)

module.exports = sidebar_items_groups_routes
