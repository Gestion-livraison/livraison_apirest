// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const CultureUpload = require("../../class/uploads/CultureUpload") // À créer si nécessaire
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const Culture = require("../../models/admin/Culture")

/**
 * Créer une nouvelle culture
 */
const createCulture = async (req, res) => {
   try {
      const { DESCRIPTION,ID_TYPE_CULTURE } = req.body
      const files = req.files || {}
      const data = { ...req.body, ...files }
      // Validation
      const validation = new Validation(data, {
         DESCRIPTION: { required: true },
         ID_TYPE_CULTURE: { required: true },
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

      // Gestion de l'upload si un fichier est fourni (ex: PHOTO)
      let uploadedPath = ""
      const uploader = new CultureUpload()
      if (files.PATH_CULTURE) {
         const { fileInfo } = await uploader.upload(files.PATH_CULTURE, false)
         uploadedPath = `${req.protocol}://${req.get("host")}/${IMAGES_DESTINATIONS.categorie}/${fileInfo.fileName}`
      }

      const result = await Culture.create({
         DESCRIPTION,
         PATH_CULTURE: uploadedPath,
         ID_TYPE_CULTURE:ID_TYPE_CULTURE
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Culture créée avec succès.",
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
 * Lister toutes les catégories (avec pagination, tri, recherche)
 */
const findAllCulture = async (req, res) => {
   try {
      const { first = 0, sortField, sortOrder, search } = req.query
      const defaultSortDirection = "DESC"

      // Définir les colonnes de tri possibles
      const sortableColumns = {
         ID_CULTURE: "ID_CULTURE",
         DESCRIPTION: "DESCRIPTION",
         PATH_CULTURE: "PATH_CULTURE",
      }

      let orderColumn = sortableColumns[sortField] || "ID_CULTURE"
      let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

      // Recherche globale
      let whereCondition = {}
      if (search && search.trim()) {
         whereCondition = {
            [Op.or]: [{ DESCRIPTION: { [Op.substring]: search } }, { PATH_CULTURE: { [Op.substring]: search } }],
         }
      }

      const result = await Culture.findAndCountAll({
         offset: parseInt(first),
         order: [[orderColumn, orderDirection]],
         where: whereCondition,
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des cultures",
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
 * Supprimer une ou plusieurs catégories (par ID)
 */
const deleteCulture = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await Culture.destroy({
         where: { ID_CULTURE: { [Op.in]: itemsIds } },
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Culture(s) supprimée(s) avec succès",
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
 * Trouver une catégorie par son ID
 */
const findOneCulture = async (req, res) => {
   try {
      const { ID_CULTURE } = req.params
      const publication = await Culture.findByPk(ID_CULTURE)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Culture non trouvée",
         })
      }
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Culture trouvée",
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
const updateCulture = async (req, res) => {
   try {
      const { ID_CULTURE } = req.params

      const { DESCRIPTION, PATH_CULTURE,ID_TYPE_CULTURE } = req.body
      const files = req.files || {}

      const publication = await Culture.findByPk(ID_CULTURE)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Culture non trouvée",
         })
      }

      // Validation optionnelle
      const validation = new Validation(req.body, {
         DESCRIPTION: { required: false },
         PATH_CULTURE: { required: false },
         ID_TYPE_CULTURE: { required: false },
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

      let newPath = PATH_CULTURE
      if (files.PATH_CULTURE) {
         const uploader = new CultureUpload()
         const { fileInfo } = await uploader.upload(files.PATH_CULTURE, false)
         newPath = `${req.protocol}://${req.get("host")}/${IMAGES_DESTINATIONS.culture}/${fileInfo.fileName}`
      }

      await Culture.update({
         DESCRIPTION: DESCRIPTION || publication.DESCRIPTION,
         PATH_CULTURE: newPath || publication.PATH_CULTURE,
         ID_TYPE_CULTURE: ID_TYPE_CULTURE || publication.ID_TYPE_CULTURE,
      }, {
         where: { ID_CULTURE: ID_CULTURE }
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Culture mise à jour avec succès",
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
   createCulture,
   findAllCulture,
   deleteCulture,
   findOneCulture,
   updateCulture,
}
