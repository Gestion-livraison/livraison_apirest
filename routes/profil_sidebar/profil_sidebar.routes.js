const express = require("express")
const profil_sidebar_controller = require("../../controllers/admin/profil_sidebar_controller")
const requireAuth = require("../../middlewares/requireAuth")
const profil_sidebar_routes = express.Router()

/**
 * Une route qui permet de creer un element
 *@method POST
 * @url //
 */

// profil_sidebar_routes.post("/", profil_sidebar_controller.createSidebarItemGroup);

/**
 * Une route qui permet de recuperer les elemnt
 *@method GET
 * @url //
 */
profil_sidebar_routes.get("/create", profil_sidebar_controller.findAllProfilSidebar)

profil_sidebar_routes.get("/connect_user", requireAuth, profil_sidebar_controller.findUserInfo)

/**
 * Une route qui permet de recuperer un elemnt via id
 *@method GET ONE
 * @url //
 */
// profil_sidebar_routes.get("/roles/:ID_PROFIL", profil_sidebar_controller.findAndCountProfilSidebar)

/**ss
 * Une route qui permet de suprimer un element via id
 *@method DELETE
 * @url //
 */

// profil_sidebar_routes.post("/detele_psr_poste", profil_sidebar_controller.deleteSidebarItemsGroups);

/**
 * Une route qui permet de mettre à jour via son id
 *@method PUT
 * @url /$uri/
 */
// profil_sidebar_routes.put("/:PSR_AFFECTATION_ID", profil_sidebar_controller.updateSidebarItemsGroups);

module.exports = profil_sidebar_routes
