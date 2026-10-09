
const express = require("express");
const Validation = require("../../class/Validation");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");

// const { Op } = require("sequelize")

const sidebar_item_groups = require("../../models/Sidebar_items_groups")
const Sidebar_items = require("../../models/Sidebar_items")
const Profil_sidebar_items = require("../../models/Profil_sidebar_items")

/**
 * CONTROLLER COMMENTAIRE
 * @date  22/03/2024
 * @param {express.Request} req
 * @param {express.Response} res
 *  COMMENTAIRE  NOM_GROUP_INTL, COMMENTAIRE_TEXT}
 * @author abdillah <abdillah@mediabox.bi>
 */

/**
 FONCTION POUR LA CREATION DE COMMENTAIRE 
 * **/
const createSidebarItemGroup = async (req, res) => {
   try {
      const { NOM_GROUP, ICON } = req.body
      const data = { ...req.body }
      const validation = new Validation(data, {
         NOM_GROUP: {
            required: true,
            length: [1, 50],
            alpha: true,
         },

         ICON: {
            required: true,
            // number: true,
         },
      })

      await validation.run()
      const isValid = await validation.isValidate()
      if (!isValid) {
         const errors = await validation.getErrors()
         res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation de données",
            result: errors,
         })
      }

      const result = await sidebar_item_groups.create({
         NOM_GROUP,
         ICON,
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "sidebar group  a été crée avec suces.",
         result: result,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}
const findAllSidebarItemsGroups = async (req, res) => {
   // console.log(req.profilId)

   try {
      // const { PROFIL_ID } = req.query
      // var Is_con = {}
      // if (PROFIL_ID) {
      //    Is_con = { ID_PROFIL: req.profilId }
      // }

      const result = await sidebar_item_groups.findAndCountAll({
         include: [
            {
               model: Sidebar_items,
               as: "sidebar_items",
               include: [
                  {
                     model: Profil_sidebar_items,
                     as: "sidebar_profils",
                     // where: {
                     //    ID_PROFIL: req.user.ID_PROFIL,
                     // },
                  },
               ],
            },
         ],
         distinct: true,
      })

      const data = result.rows.map((rowObject) => {
         const row = rowObject.toJSON()
         const NOM_GROUP_ = row.NOM_GROUP_ ? JSON.parse(row.NOM_GROUP_) : null
         var NOM_GROUP = row.NOM_GROUP
         if (NOM_GROUP_ && NOM_GROUP_[req.getLocale()]) {
            NOM_GROUP = NOM_GROUP_[req.getLocale()]
         }
         return {
            ...row,
            NOM_GROUP,
         }
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des sidebar items groups ",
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
const findAllSidebarItemsGroupsByProfils = async (req, res) => {
   try {
      const { ID_PROFIL } = req.params;

      const result = await sidebar_item_groups.findAll({
         attributes: ['ID_ITEM_GROUP', 'NOM_GROUP', 'ICON'],
         include: [
            {
               model: Sidebar_items,
               as: "sidebar_items",
               attributes: ['ID_ITEM', 'NOM', 'LIEN', 'ICON_PATH'],
               required: true,
               include: [
                  {
                     model: Profil_sidebar_items,
                     as: "sidebar_profils",
                     where: { ID_PROFIL: ID_PROFIL },
                     required: true,
                     attributes: ['CAN_READ', 'CAN_CREATE', 'CAN_DELETE', 'CAN_PROCESS']
                  },
               ],
            },
         ],
      });

      const data = result.map(group => {
         const groupJSON = group.toJSON();
         
         return {
            ID_ITEM_GROUP: groupJSON.ID_ITEM_GROUP,
            NOM_GROUP: groupJSON.NOM_GROUP,
            ICON: groupJSON.ICON,
            sidebar_items: groupJSON.sidebar_items.map(item => ({
               ID_ITEM: item.ID_ITEM,
               NOM: item.NOM,
               LIEN: item.LIEN,
               ICON_PATH: item.ICON_PATH,
               permissions: item.sidebar_profils[0] // Premier (et normalement seul) profil
            }))
         };
      });

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des groupes de sidebar items par profil",
         result: { data, totalRecords: data.length },
      });
   } catch (error) {
      console.error("Erreur:", error);
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur",
      });
   }
};
const findAllSidebarItemsGroupsByProfil = async (req, res) => {
   try {
      const { ID_PROFIL } = req.params;

      // Conversion en number si nécessaire
      const profilId = parseInt(ID_PROFIL);

      const result = await Profil_sidebar_items.findAll({
         attributes: ['ID_PROFIL_ITEM', 'CAN_READ', 'CAN_CREATE', 'CAN_DELETE', 'CAN_PROCESS'],
         where: { ID_PROFIL: profilId },
         include: [
            {
               model: Sidebar_items,
               as: "sidebar_item",
               attributes: ['ID_ITEM', 'NOM', 'LIEN', 'ICON_PATH'],
               required: true,
               include: [
                  {
                     model: sidebar_item_groups,
                     as: "sidebar_items_groups",
                     required: true,
                     attributes: ['ID_ITEM_GROUP', 'NOM_GROUP', 'ICON'] // ← IMPORTANT: ajouter les attributs
                  },
               ],
            },
         ],
      });

      // Debug: vérifier la structure des données
      console.log("Nombre d'éléments trouvés:", result.length);
      if (result.length > 0) {
         console.log("Structure du premier élément:", JSON.stringify(result[0].toJSON(), null, 2));
      }

      // Gérer le cas où result est vide
      if (!result || result.length === 0) {
         return res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Aucun élément trouvé pour ce profil",
            result: { data: [], totalRecords: 0 },
         });
      }

      // Regrouper par groupe de sidebar items
      const groupsMap = new Map();

      result.forEach(item => {
         const itemJSON = item.toJSON();
         const sidebarItem = itemJSON.sidebar_item;
         
         if (!sidebarItem || !sidebarItem.sidebar_items_groups) {
            console.warn("Item sans groupe:", itemJSON);
            return;
         }

         const group = sidebarItem.sidebar_items_groups;
         const groupId = group.ID_ITEM_GROUP;

         if (!groupsMap.has(groupId)) {
            groupsMap.set(groupId, {
               ID_ITEM_GROUP: groupId,
               NOM_GROUP: group.NOM_GROUP,
               ICON: group.ICON,
               sidebar_items: []
            });
         }

         // Ajouter l'item au groupe avec ses permissions
         groupsMap.get(groupId).sidebar_items.push({
            ID_ITEM: sidebarItem.ID_ITEM,
            NOM: sidebarItem.NOM,
            LIEN: sidebarItem.LIEN,
            ICON_PATH: sidebarItem.ICON_PATH,
            permissions: {
               ID_PROFIL_ITEM: itemJSON.ID_PROFIL_ITEM,
               CAN_READ: itemJSON.CAN_READ,
               CAN_CREATE: itemJSON.CAN_CREATE,
               CAN_DELETE: itemJSON.CAN_DELETE,
               CAN_PROCESS: itemJSON.CAN_PROCESS
            }
         });
      });

      const data = Array.from(groupsMap.values());

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des groupes de sidebar items par profil",
         result: { data, totalRecords: data.length },
      });
   } catch (error) {
      console.error("Erreur détaillée:", error);
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur",
      });
   }
};
const findOneSidebarItemsGroups = async (req, res) => {
   try {
      const { ID_ITEM_GROUP } = req.params
      const sideabrItemsGroups = await sidebar_item_groups.findOne({
         where: {
            ID_ITEM_GROUP,
         },
      })
      if (sideabrItemsGroups) {
         res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "sideabr Items Groups",
            result: sideabrItemsGroups,
         })
      } else {
         res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "sideabr Items Groups non trouvé",
         })
      }
   } catch (error) {
      console.log(error)
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const updateSidebarItemsGroups = async (req, res) => {
   try {
      const { ID_ITEM_GROUP } = req.params
      const { NOM_GROUP, ICON } = req.body
      const data = { ...req.body }

      const validation = new Validation(data, {
         NOM_GROUP: {
            required: true,
            length: [1, 245],
            alpha: true,
         },
         ICON: {
            required: true,
         },
      })

      await validation.run()
      const isValid = await validation.isValidate()
      if (!isValid) {
         const errors = await validation.getErrors()
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation de données",
            result: errors,
         })
      }

      const sidebarItemsGroups = await sidebar_item_groups.update(
         {
            NOM_GROUP,
            ICON,
         },
         {
            where: { ID_ITEM_GROUP: ID_ITEM_GROUP },
         },
      )

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "L'sidebar Items group a été modifié avec succes",
         result: sidebarItemsGroups,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const deleteSidebarItemsGroups = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)

      await sidebar_item_groups.destroy({
         where: {
            ID_ITEM_GROUP: itemsIds,
         },
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Les éléments ont été supprimés avec succes.",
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
   createSidebarItemGroup,
   findAllSidebarItemsGroups,
   findOneSidebarItemsGroups,
   updateSidebarItemsGroups,
   deleteSidebarItemsGroups,
   findAllSidebarItemsGroupsByProfil
}
