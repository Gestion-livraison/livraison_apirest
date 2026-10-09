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


const adminRouter = express.Router();

adminRouter.use('/auth', auth_routes)
adminRouter.use('/utilisateur', user_routes)
adminRouter.use('/profile', profil_routes)


adminRouter.use('/profil-sidebar',profile_sidebar_routes)
adminRouter.use('/sidebar-item-group',sidebar_items_groups_routes)
adminRouter.use('/sidebar-items',Sidebar_items_routes)
adminRouter.use('/profil',profiles_routes)
adminRouter.use("/sidebar_items", all_sidebar_items_router);
adminRouter.use("/sidebar_items", all_sidebar_items_router);
adminRouter.use("/sidebar_items",sidebar_router);


module.exports = adminRouter

