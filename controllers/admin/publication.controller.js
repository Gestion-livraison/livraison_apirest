// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const Publication = require("../../models/admin/Publications")
const PublicationUpload = require("../../class/uploads/PublicationUpload") // À créer si nécessaire
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")

/**
 * Créer une nouvelle publication
 */
const createPublication = async (req, res) => {
   try {
      const { DESCRIPTION, DATE_PUBLICATION, TITRE } = req.body
      const files = req.files || {}
      const data = { ...req.body, ...files }

      // Validation
      const validation = new Validation(data, {
         DESCRIPTION: { required: true },
         DATE_PUBLICATION: { required: true },
         TITRE: { required: true },
         // PATH_PUBLICATION peut être optionnel si on upload un fichier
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

      // Gestion de l'upload si un fichier est fourni (ex: PHOTO)
      let uploadedPath = ""
      const uploader = new PublicationUpload()
      if (files.PATH_PUBLICATION) {
         const { fileInfo } = await uploader.upload(files.PATH_PUBLICATION, false)
         uploadedPath = `${req.protocol}://${req.get("host")}/${IMAGES_DESTINATIONS.publication}/${fileInfo.fileName}`
      }

      const result = await Publication.create({
         DESCRIPTION,
         DATE_PUBLICATION,
         TITRE,
         PATH_PUBLICATION: uploadedPath,
         IS_ACTIF: 1, // Par défaut actif à la création
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Publication créée avec succès.",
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
const findAllPublication = async (req, res) => {
   try {
      const { first = 0, sortField, sortOrder, search } = req.query
      const defaultSortDirection = "DESC"

      // Définir les colonnes de tri possibles
      const sortableColumns = {
         ID_PUBLICATION: "ID_PUBLICATION",
         DESCRIPTION: "DESCRIPTION",
         DATE_PUBLICATION: "DATE_PUBLICATION",
         PATH_PUBLICATION: "PATH_PUBLICATION",
      }

      let orderColumn = sortableColumns[sortField] || "ID_PUBLICATION"
      let orderDirection = (sortOrder == 1) ? "ASC" : (sortOrder == -1) ? "DESC" : defaultSortDirection

      // Recherche globale
      let whereCondition = {}
      if (search && search.trim()) {
         whereCondition = {
            [Op.or]: [
               { DESCRIPTION: { [Op.substring]: search } },
               { PATH_PUBLICATION: { [Op.substring]: search } }
            ]
         }
      }

      const result = await Publication.findAndCountAll({
         offset: parseInt(first),
         order: [[orderColumn, orderDirection]],
         where: whereCondition,
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des publications",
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
const deletePublication = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await Publication.destroy({
         where: { ID_PUBLICATION: { [Op.in]: itemsIds } }
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Publication(s) supprimée(s) avec succès",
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
const findOnePublication = async (req, res) => {
   try {
      const { ID_PUBLICATION } = req.params
      const publication = await Publication.findByPk(ID_PUBLICATION)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Publication non trouvée",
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
const updatePublication = async (req, res) => {
   try {
      const { ID_PUBLICATION } = req.params
         
      const { DESCRIPTION, DATE_PUBLICATION, PATH_PUBLICATION, TITRE } = req.body
      const files = req.files || {}

      const publication = await Publication.findByPk(ID_PUBLICATION)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Publication non trouvée",
         })
      }

      // Validation optionnelle
      const validation = new Validation(req.body, {
         DESCRIPTION: { required: false },
         DATE_PUBLICATION: { required: false },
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

      let newPath = PATH_PUBLICATION
      if (files.PATH_PUBLICATION) {
         const uploader = new PublicationUpload()
         const { fileInfo } = await uploader.upload(files.PATH_PUBLICATION, false)
         newPath = `${req.protocol}://${req.get("host")}/${IMAGES_DESTINATIONS.publication}/${fileInfo.fileName}`
      }

      await publication.update({
         DESCRIPTION: DESCRIPTION || publication.DESCRIPTION,
         DATE_PUBLICATION: DATE_PUBLICATION || publication.DATE_PUBLICATION,
         PATH_PUBLICATION: newPath || publication.PATH_PUBLICATION,
         TITRE: TITRE || publication.TITRE,
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Publication mise à jour avec succès",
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
 * Activer/Désactiver une publication (si champ IS_ACTIF existe)
 */
const togglePublicationStatus = async (req, res) => {
   try {
      const { ID_PUBLICATION } = req.params
      const publication = await Publication.findByPk(ID_PUBLICATION)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Publication non trouvée",
         })
      }
      const newStatus = publication.IS_ACTIF === 1 ? 0 : 1
      await publication.update({ IS_ACTIF: newStatus })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: newStatus === 1 ? "Publication activée" : "Publication désactivée",
         result: { ID_PUBLICATION, IS_ACTIF: newStatus },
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
   createPublication,
   findAllPublication,
   deletePublication,
   findOnePublication,
   updatePublication,
   togglePublicationStatus,
}