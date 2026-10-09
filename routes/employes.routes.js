const express = require("express")
const requireAuth = require("../middleware/requireAuth")
const employer_controller = require("../controllers/employes.controller")
const employe_routes = express.Router("")
employe_routes.post("/create" ,employer_controller.createEmployer)
employe_routes.get("/",employer_controller.findAll)
employe_routes.get("/findAllemployes",employer_controller.findAllemployes)
employe_routes.put("/update/:ID_EMPLOYE", employer_controller.updateEmployes)
employe_routes.get("/getemploye/:ID_EMPLOYE", employer_controller.findAllbyid)
employe_routes.delete("/delete/:ID_EMPLOYE", employer_controller.deleteItems)
employe_routes.put("/edit_status/:ID_EMPLOYE", employer_controller.edit_status)
employe_routes.get("/checkemail/:EMAIL", employer_controller.checkEmail)

// employe_routes.get("/checktelephone1/telephone1", employer_controller.checkTelephone1)
// employe_routes.get("/checktelephone2/telephone2", employer_controller.checkTelephone2)

module.exports = employe_routes