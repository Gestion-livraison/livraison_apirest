// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const Projet = require("../../models/admin/Projet")
const { required } = require("nodemon/lib/config")

/**
 * Créer une nouvelle publication
 */
const createProjet = async (req, res) => {
   try {
      const { DESCRIPTION,TITRE,DATE_DEBUT,DATE_FIN,BUDGET } = req.body
      const validation = new Validation(req.body, {
         DESCRIPTION: { required: true },
         TITRE:{required:true},
         DATE_DEBUT:{required:true},
         DATE_FIN:{required:true},
         BUDGET:{required:true} 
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

      const result = await Projet.create({
         DESCRIPTION,
         TITRE,
         DATE_DEBUT,
         DATE_FIN,
         BUDGET,
         STATUT: 1,
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Projet créé  avec succès.",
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
const findAllProject = async (req, res) => {
   try {
      const { first = 0, sortField, sortOrder, search } = req.query
      const defaultSortDirection = "DESC"

      // Définir les colonnes de tri possibles
      const sortableColumns = {
         DESCRIPTION: "DESCRIPTION",
      }

      let orderColumn = sortableColumns[sortField] || "ID_PROJET"
      let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

      // Recherche globale
      let whereCondition = {}
      if (search && search.trim()) {
         whereCondition = {
            [Op.or]: [{ DESCRIPTION: { [Op.substring]: search } }],
         }
      }

      const result = await Projet.findAndCountAll({
         offset: parseInt(first),
         order: [[orderColumn, orderDirection]],
         where: whereCondition,
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des projets récupérée avec succès",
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
const deleteProjet = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await Projet.destroy({
         where: { ID_PROJET: { [Op.in]: itemsIds } },
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Projet(s) supprimé(s) avec succès",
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
const findOneProjet = async (req, res) => {
   try {
      const { ID_PROJET } = req.params
      const publication = await Projet.findByPk(ID_PROJET)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Projet non trouvé",
         })
      }
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Projet trouvé avec succès",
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
const updateProjet = async (req, res) => {
   try {
      const { ID_PROJET } = req.params
      const { DESCRIPTION, TITRE, DATE_DEBUT, DATE_FIN, BUDGET } = req.body
      const publication = await Projet.findByPk(ID_PROJET)
      if (!publication) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Projet non trouvé",
         })
      }

      // Validation optionnelle
      const validation = new Validation(req.body, {
         DESCRIPTION: { required: false },
         DATE_DEBUT: { required: false },
         DATE_FIN: { required: false },
         TITRE: { required: false },
         BUDGET: { required: false },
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

      await Projet.update({
         DESCRIPTION: DESCRIPTION || publication.DESCRIPTION,
         TITRE:TITRE || publication.TITRE,
         DATE_DEBUT:DATE_DEBUT,
         DATE_FIN :DATE_FIN,
         BUDGET: BUDGET || publication.BUDGET
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Projet mis à jour avec succès",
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
   createProjet,
   findAllProject,
   deleteProjet,
   findOneProjet,
   updateProjet,
}
