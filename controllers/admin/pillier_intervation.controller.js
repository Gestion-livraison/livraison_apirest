// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const PublicationUpload = require("../../class/uploads/PublicationUpload") // À créer si nécessaire
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const pillier_intervation = require("../../models/admin/Pillier_intervation")

/**
 * Créer une nouvelle publication
 */
const createPilier = async (req, res) => {
   try {
      const { DESCRIPTION} = req.body
      const files = req.files || {}
      const data = { ...req.body, ...files }

      // Validation
      const validation = new Validation(data, {
         DESCRIPTION: { required: true },
      })
      await validation.run()
      if (!await validation.isValidate()) {
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation des données",
            result: await validation.getErrors(),
         })
      }

     
      const result = await pillier_intervation.create({
         DESCRIPTION,
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Categorie créée avec succès.",
         result,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur",
      })
   }
}

/**
 * Lister toutes les publications (avec pagination, tri, recherche)
 */
const findAllPilier = async (req, res) => {
   try {
      const { first = 0, sortField, sortOrder, search } = req.query
      const defaultSortDirection = "DESC"

      // Définir les colonnes de tri possibles
      const sortableColumns = {
         DESCRIPTION: "DESCRIPTION",
      }

      let orderColumn = sortableColumns[sortField] || "ID_PILLIER"
      let orderDirection = (sortOrder == 1) ? "ASC" : (sortOrder == -1) ? "DESC" : defaultSortDirection

      // Recherche globale
      let whereCondition = {}
      if (search && search.trim()) {
         whereCondition = {
            [Op.or]: [
               { DESCRIPTION: { [Op.substring]: search } },
            ]
         }
      }

      const result = await pillier_intervation.findAndCountAll({
         offset: parseInt(first),
         order: [[orderColumn, orderDirection]],
         where: whereCondition,
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des categories",
         result: {
            data: result.rows,
            totalRecords: result.count,
         },
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur",
      })
   }
}

/**
 * Supprimer une ou plusieurs publications (par ID)
 */
const deletePilier = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await pillier_intervation.destroy({
         where: { ID_PILLIER: { [Op.in]: itemsIds } }
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Categorie(s) supprimée(s) avec succès",
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur",
      })
   }
}

/**
 * Trouver une publication par son ID
 */
const findOnePilier = async (req, res) => {
   try {
      const { ID_PILLIER} = req.params
      const publication = await pillier_intervation.findByPk(ID_PILLIER)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Categorie non trouvée",
         })
      }
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Publication trouvée",
         result: publication,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur",
      })
   }
}

/**
 * Mettre à jour une publication
 */
const updatePilier = async (req, res) => {
   try {
      const { ID_PILLIER } = req.params
         
      const { DESCRIPTION} = req.body
      

      const publication = await pillier_intervation.findByPk(ID_PILLIER)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Categorie non trouvée",
         })
      }

      // Validation optionnelle
      const validation = new Validation(req.body, {
         DESCRIPTION: { required: false },
        
      })
      await validation.run()
      if (!await validation.isValidate()) {
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation",
            result: await validation.getErrors(),
         })
      }

     
      await pillier_intervation.update({
         DESCRIPTION: DESCRIPTION || publication.DESCRIPTION,
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Categorie mise à jour avec succès",
         result: publication,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur",
      })
   }
}




module.exports = {
   createPilier,
   findAllPilier,
   deletePilier,
   findOnePilier,
   updatePilier,
  
}