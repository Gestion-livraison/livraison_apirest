// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const CategorieUpload = require("../../class/uploads/CategorieUpload") // À créer si nécessaire
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const Categorie_poisson = require("../../models/admin/Categorie_possion")

/**
 * Créer une nouvelle catégorie
 */
const createCategorie = async (req, res) => {
   try {
      const { DESCRIPTION } = req.body
      const files = req.files || {}
      const data = { ...req.body, ...files }

      // Validation
      const validation = new Validation(data, {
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

      // Gestion de l'upload si un fichier est fourni (ex: PHOTO)
      let uploadedPath = ""
      const uploader = new CategorieUpload()
      if (files.PATH_CATEGORIE) {
         const { fileInfo } = await uploader.upload(files.PATH_CATEGORIE, false)
         uploadedPath = `${req.protocol}://${req.get("host")}/${IMAGES_DESTINATIONS.categorie}/${fileInfo.fileName}`
      }

      const result = await Categorie_poisson.create({
         DESCRIPTION,
         PATH_CATEGORIE: uploadedPath,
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
 * Lister toutes les catégories (avec pagination, tri, recherche)
 */
const findAllCategorie = async (req, res) => {
   try {
      const { first = 0, sortField, sortOrder, search } = req.query
      const defaultSortDirection = "DESC"

      // Définir les colonnes de tri possibles
      const sortableColumns = {
         ID_CATEGORIE: "ID_CATEGORIE",
         DESCRIPTION: "DESCRIPTION",
         PATH_CATEGORIE: "PATH_CATEGORIE",
      }

      let orderColumn = sortableColumns[sortField] || "ID_CATEGORIE"
      let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

      // Recherche globale
      let whereCondition = {}
      if (search && search.trim()) {
         whereCondition = {
            [Op.or]: [{ DESCRIPTION: { [Op.substring]: search } }, { PATH_CATEGORIE: { [Op.substring]: search } }],
         }
      }

      const result = await Categorie_poisson.findAndCountAll({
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
 * Supprimer une ou plusieurs catégories (par ID)
 */
const deleteCategorie = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await Categorie_poisson.destroy({
         where: { ID_CATEGORIE: { [Op.in]: itemsIds } },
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
 * Trouver une catégorie par son ID
 */
const findOneCategorie = async (req, res) => {
   try {
      const { ID_CATEGORIE } = req.params
      const publication = await Categorie_poisson.findByPk(ID_CATEGORIE)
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
         message: "Categorie trouvée",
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
const updateCategorie = async (req, res) => {
   try {
      const { ID_CATEGORIE } = req.params

      const { DESCRIPTION, PATH_CATEGORIE } = req.body
      const files = req.files || {}

      const publication = await Categorie_poisson.findByPk(ID_CATEGORIE)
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
         DATE_PUBLICATION: { required: false },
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

      let newPath = PATH_CATEGORIE
      if (files.PATH_CATEGORIE) {
         const uploader = new CategorieUpload()
         const { fileInfo } = await uploader.upload(files.PATH_CATEGORIE, false)
         newPath = `${req.protocol}://${req.get("host")}/${IMAGES_DESTINATIONS.publication}/${fileInfo.fileName}`
      }

      await Categorie_poisson.update({
         DESCRIPTION: DESCRIPTION || publication.DESCRIPTION,
         PATH_CATEGORIE: newPath || publication.PATH_CATEGORIE,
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
   createCategorie,
   findAllCategorie,
   deleteCategorie,
   findOneCategorie,
   updateCategorie,
}
