// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const { required } = require("nodemon/lib/config")
const Partenaire = require("../../models/admin/Partenaire")
const PartenaireUpload = require("../../class/uploads/PartenaireUpload")
/**
 * Créer une nouvelle publication
 */
const createPartenaire = async (req, res) => {
   try {
      const { NOM,EMAIL,TELEPHONE,ADRESSE} = req.body
      const files = req.files || {}
      const data={...req.body,...files}
// return console.log(data,'les donne  ')
      const validation = new Validation(data, {
         NOM: { required: true },
         EMAIL:{required:true},
         TELEPHONE:{required:true},
         ADRESSE:{required:true},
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

      let uploadedPath = ""
      const uploader = new PartenaireUpload()
      if (files.PATH_PARTENAIRE) {
         const { fileInfo } = await uploader.upload(files.PATH_PARTENAIRE, false)
         uploadedPath = `${req.protocol}://${req.get("host")}/${IMAGES_DESTINATIONS.partenaire}/${fileInfo.fileName}`
      }

      const result = await Partenaire.create({
         NOM,
         EMAIL,
         TELEPHONE,
         ADDRESSE:ADRESSE,
         PATH_PARTENAIRE: uploadedPath,
         STATUT:1
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Partenaire créé  avec succès.",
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
const findAllPartenaire = async (req, res) => {
   try {
      const { first = 0, sortField, sortOrder, search } = req.query
      const defaultSortDirection = "DESC"

      // Définir les colonnes de tri possibles
      const sortableColumns = {
         NOM: "NOM",
      }

      let orderColumn = sortableColumns[sortField] || "ID_PARTENAIRE"
      let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

      // Recherche globale
      let whereCondition = {}
      if (search && search.trim()) {
         whereCondition = {
            [Op.or]: [{ NOM: { [Op.substring]: search } }],
         }
      }

      const result = await Partenaire.findAndCountAll({
         offset: parseInt(first),
         order: [[orderColumn, orderDirection]],
         where: whereCondition,
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des partenaires récupérée avec succès",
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
const deletePartenaire = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await Partenaire.destroy({
         where: { ID_PARTENAIRE: { [Op.in]: itemsIds } },
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Partenaire(s) supprimé(s) avec succès",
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
const findOnePartenaire = async (req, res) => {
   try {
      const { ID_PARTENAIRE } = req.params
      const publication = await Partenaire.findByPk(ID_PARTENAIRE)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Partenaire non trouvé",
         })
      }
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Partenaire trouvé avec succès",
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
const updatePartenaire = async (req, res) => {
   try {
      const { ID_PARTENAIRE } = req.params
      const { NOM, EMAIL, TELEPHONE, ADDRESSE, PATH_PARTENAIRE } = req.body
      const publication = await Partenaire.findByPk(ID_PARTENAIRE)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Partenaire non trouvé",
         })
      }

      // Validation optionnelle
      const validation = new Validation(req.body, {
         NOM: { required: false },
         TELEPHONE: { required: false },
         ADDRESSE: { required: false },
         EMAIL: { required: false },
         PATH_PARTENAIRE: { required: false },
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

      await Partenaire.update({
         NOM: NOM || publication.NOM,
         EMAIL:EMAIL || publication.EMAIL,
         TELEPHONE:TELEPHONE,
         ADDRESSE :ADDRESSE,
         PATH_PARTENAIRE: PATH_PARTENAIRE || publication.PATH_PARTENAIRE
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Partenaire mis à jour avec succès",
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
   createPartenaire,
   findAllPartenaire,
   deletePartenaire,
   findOnePartenaire,
   updatePartenaire,
}
