const express = require('express');
const auth_routes = require('./auth.routes');
const user_routes = require('./user.routes');
const profil_routes = require('./profil.routes');
const profile_sidebar_routes = require('../profil_sidebar/profile_sidebar.router');
const sidebar_items_groups_routes = require('../sidebarGroup/sidebar_items_groups_router');
const Sidebar_items_routes = require('../sidebarItems/Sidebar_items_router');
const profiles_routes = require('../profil/profilRouter');
const all_sidebar_items_router = require("../administration/Profil/sidebar_items_provider");
const sidebar_router = require("../administration/sidebar/sidebar_provider");

const commande_routes = require('./comande.routes')
const client_routes = require('./clients.routes')
const stock_routes = require('./stock.routes')
const produit_routes = require('./produit.routes')
const typeproduit_routes = require('./type_produit.routes')
const employe_routes = require('./employe.routes')
const vehicule_routes = require('./vehicule.routes');
const modele_routes = require('./model.routes');
const marque_routes = require('./marque.routes');
const assureur_routes = require('./assureur.routes');
const adminRouter = express.Router();

adminRouter.use('/auth', auth_routes)
adminRouter.use('/utilisateur', user_routes)
adminRouter.use('/profile', profil_routes)


adminRouter.use('/profil-sidebar', profile_sidebar_routes)
adminRouter.use('/sidebar-item-group', sidebar_items_groups_routes)
adminRouter.use('/sidebar-items', Sidebar_items_routes)
adminRouter.use('/profil', profiles_routes)
adminRouter.use("/sidebar_items", all_sidebar_items_router);
adminRouter.use("/sidebar_items", all_sidebar_items_router);
adminRouter.use("/sidebar_items", sidebar_router);

adminRouter.use('/commande', commande_routes)
adminRouter.use('/client', client_routes)
adminRouter.use('/stock', stock_routes)
adminRouter.use('/produit', produit_routes)
adminRouter.use('/typeproduit', typeproduit_routes)
adminRouter.use('/employe', employe_routes)
adminRouter.use('/vehicule', vehicule_routes)
adminRouter.use('/model', modele_routes)
adminRouter.use('/marque', marque_routes)
adminRouter.use('/assureur', assureur_routes)

module.exports = adminRouter

