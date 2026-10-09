const express = require("express");
const all_motifTraitemtSignalemt_routes = require("./motifTraitementSignalement.routes");
const all_motifTraitemtSignalemt_router = express.Router();

all_motifTraitemtSignalemt_router.use("/", all_motifTraitemtSignalemt_routes);

module.exports = all_motifTraitemtSignalemt_router;
