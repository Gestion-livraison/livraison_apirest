// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const Profil = require("../../models/admin/Profils")
const Profil_sidebar_items = require("../../models/admin/Profil_sidebar_items")

/**
 * La fonction create Profil ticket permet de cree une nouvelle Profil ticket
 * @date  Mar 18 2025
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Abdillah ally <abdillah@mediabox.bi>
 */

const createProfil = async (req, res) => {
   try {
      const { DESCRIPTION, SIDEBAR_ITEMS: SIDEBAR_ITEMSStrng } = req.body

      const data = { ...req.body }
      const SIDEBAR_ITEMS = JSON.parse(SIDEBAR_ITEMSStrng)

      const validation = new Validation(data, {
         DESCRIPTION: {
            required: true,
            // length: [1, 245],
            // alpha: true,
         },
      })

      await validation.run()
      const isValid = await validation.isValidate()

      if (!isValid) {
         const errors = await validation.getErrors()
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation des données",
            result: errors,
         })
      }

      const result = await Profil.create({
         DESCRIPTION,
      })

      const sidebarItems = SIDEBAR_ITEMS.map((item) => {
         return {
            ID_PROFIL: result.toJSON().ID_PROFIL,
            ID_ITEM: item.ID_ITEM,
            CAN_READ: item.CAN_READ,
            CAN_CREATE: item.CAN_CREATE,
            CAN_DELETE: item.CAN_DELETE,
            CAN_PROCESS: item.CAN_PROCESS,
         }
      })

      await Profil_sidebar_items.bulkCreate(sidebarItems)

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Le profil a été créé avec succès.",
         result: result,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard" + error,
      })
   }
}

/**
 * la function find all elements permet de listes tous les elements de la base des donnees
 * @date  Mar 18 2025
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Eraste <eraste@mediabox.bi>
 */

const findAllElements = async (req, res) => {
   try {
      const { first = 0, sortField, sortOrder, search } = req.query

      const defaultSortDirection = "DESC"
      const sortColumns = {
         PROFIL: {
            as: "PROFIL",
            fields: {
               ID_PROFIL: "ID_PROFIL",
               DESCRIPTION: "DESCRIPTION",
            },
         },
      }

      var orderColumn, orderDirection

      // sorting
      var sortModel
      if (sortField) {
         for (let key in sortColumns) {
            if (Object.prototype.hasOwnProperty.call(sortColumns[key].fields, sortField)) {
               sortModel = {
                  model: key,
                  as: sortColumns[key].as,
               }
               orderColumn = sortColumns[key].fields[sortField]
               break
            }
         }
      }

      if (!orderColumn || !sortModel) {
         orderColumn = sortColumns.PROFIL.fields.ID_PROFIL
         sortModel = {
            model: "Profil",
            as: sortColumns.PROFIL.as,
         }
      }

      // orderingdigital_psr
      if (sortOrder == 1) {
         orderDirection = "ASC"
      } else if (sortOrder == -1) {
         orderDirection = "DESC"
      } else {
         orderDirection = defaultSortDirection
      }

      // searching
      const globalSearchColumns = ["DESCRIPTION"]

      var globalSearchWhereLike = {}

      if (search && search.trim() != "") {
         const searchWildCard = {}
         globalSearchColumns.forEach((column) => {
            searchWildCard[column] = {
               [Op.substring]: search,
            }
         })
         globalSearchWhereLike = {
            [Op.or]: searchWildCard,
         }
      }

      const result = await Profil.findAndCountAll({
         offset: parseInt(first),
         order: [[sortModel, orderColumn, orderDirection]],
         where: {
            ...globalSearchWhereLike,
         },
      })

      const data = result.rows.map((rowObject) => {
         const row = rowObject.toJSON()

         var DESCRIPTION = row.DESCRIPTION
         // console.log(DESCRIPTION)

         return {
            ...row,
            DESCRIPTION,
         }
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des Profils",
         result: {
            data: data,
            totalRecords: result.count,
         },
      })
      
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

/**
 * La fonction delete permet de supprimer un Profil
 * @date  Mar 18 2025
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Eraste <eraste@mediabox.bi>
 */

const deleteItems = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await Profil.destroy({
         where: {
            ID_PROFIL: {
               [Op.in]: itemsIds,
            },
         },
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "L'element a ete supprimer avec success",
      })
   } catch (error) {
      console.log(error)
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

/**
 * La fucntion find one profil permet de trouver un seul element du profil via son id
 * @date  Mar 18 2025
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Eraste <eraste@mediabox.bi>
 */

const findOneElement = async (req, res) => {
   try {
      const { ID_PROFIL } = req.params
      const profile = await Profil.findOne({
         where: {
            ID_PROFIL,
         },
         include: {
            model: Profil_sidebar_items,
            as: "profil_sidebar_items",
            required: false,
         },
      })
      if (profile) {
         res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Le Profil trouve avec succes",
            result: profile,
         })
      } else {
         res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Le Profil non trouvé",
         })
      }
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

/**
 * La fonction update profil permet de modifier un profil via son id
 * @date  18/03/2025
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Eraste <eraste@mediabox.bi>
 */

const updateProfil = async (req, res) => {
   try {
      const { ID_PROFIL } = req.params
      const { DESCRIPTION, SIDEBAR_ITEMS: SIDEBAR_ITEMSStrng } = req.body

      const data = { ...req.body }
      const SIDEBAR_ITEMS = JSON.parse(SIDEBAR_ITEMSStrng)
      const validation = new Validation(data, {
         DESCRIPTION: {
            required: false,
            length: [2, 245],
            alpha: true,
         },
      })

      await validation.run()
      const isValid = await validation.isValidate()

      if (!isValid) {
         const errors = await validation.getErrors()
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation des données",
            result: errors,
         })
      }

      const profil = await Profil.findByPk(ID_PROFIL)

      if (!profil) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Le Profil n'a pas été trouvé",
         })
      }

      const updateProfil = await Profil.update(
         {
            DESCRIPTION,
         },
         { where: { ID_PROFIL: ID_PROFIL } },
      )
      // Mettre à jour les éléments de la sidebar
      await Profil_sidebar_items.destroy({ where: { ID_PROFIL: ID_PROFIL } })

      const sidebarItems = SIDEBAR_ITEMS.map((item) => {
         return {
            ID_PROFIL: ID_PROFIL,
            ID_ITEM: item.ID_ITEM,
            CAN_READ: item.CAN_READ,
            CAN_CREATE: item.CAN_CREATE,
            CAN_DELETE: item.CAN_DELETE,
            CAN_PROCESS: item.CAN_PROCESS,
         }
      })

      await Profil_sidebar_items.bulkCreate(sidebarItems)

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Le Profil a été modifié avec succès",
         result: updateProfil,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const desactiveActiveProfil = async (req, res) => {
   try {
      const { ID_PROFIL } = req.params
      // Récupérer l'utilisateur par USER_ID
      const profil = await Profil.findByPk(ID_PROFIL)

      // Vérifier si l'profil existe
      if (!profil) {
         return res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Utilisateur non trouvé",
         })
      }

      // Déterminer la nouvelle valeur de IS_ACTIF
      const newStatus = profil.IS_ACTIF === 1 ? 0 : 1

      // Mettre à jour le statut de l'utilisateur
      await Profil.update(
         { IS_ACTIF: newStatus },
         {
            where: {
               ID_PROFIL,
            },
         },
      )

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: newStatus === 1 ? "Profil activé avec succès" : "Profil désactivé avec succès",
         result: { ID_PROFIL, IS_ACTIF: newStatus },
      })
   } catch (error) {
      console.log(error)
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

module.exports = {
   createProfil,
   findAllElements,
   deleteItems,
   findOneElement,
   updateProfil,
   desactiveActiveProfil,
}
