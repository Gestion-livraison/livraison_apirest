// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const PublicationUpload = require("../../class/uploads/PublicationUpload") // À créer si nécessaire
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const Culture = require("../../models/admin/Culture")
const Type_culture = require("../../models/admin/Type_culture")

/**
 * Créer une nouvelle publication
 */
const createType_culture = async (req, res) => {
   try {
      const { DESCRIPTION } = req.body

      // Validation
      const validation = new Validation(req.body, {
         DESCRIPTION: { required: true },
      })
      await validation.run()
      if (!(await validation.isValidate())) {
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation des données",
            result: await validation.getErrors(),
         })
      }

      const result = await Type_culture.create({
         DESCRIPTION,
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Type de culture créé avec succès.",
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
const findAllType_culture = async (req, res) => {
   try {
      const { first = 0, sortField, sortOrder, search } = req.query
      const defaultSortDirection = "DESC"

      // Définir les colonnes de tri possibles
      const sortableColumns = {
         DESCRIPTION: "DESCRIPTION",
      }

      let orderColumn = sortableColumns[sortField] || "ID_TYPE_CULTURE"
      let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

      // Recherche globale
      let whereCondition = {}
      if (search && search.trim()) {
         whereCondition = {
            [Op.or]: [{ DESCRIPTION: { [Op.substring]: search } }],
         }
      }

      const result = await Type_culture.findAndCountAll({
         offset: parseInt(first),
         order: [[orderColumn, orderDirection]],
         where: whereCondition,
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des types de culture",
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
const deleteType_culture = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await Type_culture.destroy({
         where: { ID_TYPE_CULTURE: { [Op.in]: itemsIds } },
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Type(s) de culture supprimé(s) avec succès",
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
const findOneType_culture = async (req, res) => {
   try {
      const { ID_TYPE_CULTURE } = req.params
      const publication = await Type_culture.findByPk(ID_TYPE_CULTURE)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Type de culture non trouvé",
         })
      }
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Type de culture trouvé",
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
 * Mettre à jour un type de culture
 */
const updateType_culture = async (req, res) => {
   try {
      const { ID_TYPE_CULTURE } = req.params

      const { DESCRIPTION } = req.body

      const publication = await Type_culture.findByPk(ID_TYPE_CULTURE)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Type de culture non trouvé",
         })
      }

      // Validation optionnelle
      const validation = new Validation(req.body, {
         DESCRIPTION: { required: false },
      })
      await validation.run()
      if (!(await validation.isValidate())) {
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation",
            result: await validation.getErrors(),
         })
      }

      await Type_culture.update(
         {
            DESCRIPTION: DESCRIPTION || publication.DESCRIPTION,
         },
         { ID_TYPE_CULTURE: ID_TYPE_CULTURE },
      )

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Type de culture mis à jour avec succès",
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
   createType_culture,
   findAllType_culture,
   deleteType_culture,
   findOneType_culture,
   updateType_culture,
}
