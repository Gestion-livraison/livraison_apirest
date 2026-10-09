const express = require("express")
const profil_routes = express.Router("")
const profil_controller = require("../controllers/profil.controller")



profil_routes.post("/create_profil" ,profil_controller.createProfil)
profil_routes.get("/findAll_profil",profil_controller.findAllProfil)
profil_routes.get("/getOne_profil/:ID_PROFIL", profil_controller.getOneProfil)
profil_routes.put("/update_profil/:ID_PROFIL", profil_controller.updateProfil)
profil_routes.delete("/delete_profil/:ID_PROFIL", profil_controller.deleteProfil)

   
module.exports = profil_routes