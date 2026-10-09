const express = require("express");
const { Op } = require("sequelize");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Sidebar_items = require("../../models/admin/Sidebar_items");

/**
 * Fonction model qui permet d'afficher les profils
 * @date  27/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Fa_Brice <mubango.fabrice@mediabox.bi>
 */

const findAll = async (req, res) => {
  try {
    let {
      rows = 10,
      first = 0,
      sortField,
      sortOrder,
      search,
      codes = null,
    } = req.query;

    const defaultSortField = "NOM";
    const defaultSortDirection = "DESC";
    const sortColumns = {
      sidebar_items: {
        as: "sidebar_items",
        fields: {
          // ID_ITEM: "sidebar_items.ID_ITEM",
          ID_ITEM_GROUP: "ID_ITEM_GROUP",
          NOM: "NOM",
          // NOM_INTL: "NOM_INTL",
          LIEN: "LIEN",
        },
      },
    };

    var orderColumn, orderDirection;

    // sorting
    var sortModel;
    if (sortField) {
      for (let key in sortColumns) {
        if (sortColumns[key].fields.hasOwnProperty(sortField)) {
          sortModel = {
            model: key,
            as: sortColumns[key].as,
          };
          orderColumn = sortColumns[key].fields[sortField];
          break;
        }
      }
    }
    if (!orderColumn || !sortModel) {
      orderColumn = sortColumns.sidebar_items.fields.NOM;
      sortModel = {
        model: "sidebar_items",
        as: sortColumns.sidebar_items,
      };
    }
    // ordering
    if (sortOrder == 1) {
      orderDirection = "ASC";
    } else if (sortOrder == -1) {
      orderDirection = "DESC";
    } else {
      orderDirection = defaultSortDirection;
    }

    // searching
    const globalSearchColumns = ["ID_ITEM"];
    var globalSearchWhereLike = {};
    if (search && search.trim() != "") {
      const searchWildCard = {};
      globalSearchColumns.forEach((column) => {
        searchWildCard[column] = {
          [Op.substring]: search,
        };
      });
      globalSearchWhereLike = {
        [Op.or]: searchWildCard,
      };
    }

    const result = await Sidebar_items.findAndCountAll({
      offset: parseInt(first),
      order: [[sortModel, orderColumn, orderDirection]],
      where: {
        ...globalSearchWhereLike,
      },
    });

    // const data = result.rows.map((rowObject) => {
    //   const row = rowObject.toJSON();
    //   const NOM_INTL = row.NOM_INTL ? JSON.parse(row.NOM_INTL) : null;
    //   var DESCRIPTION = row.NOM;
    //   if (NOM_INTL && NOM_INTL[req.getLocale()]) {
    //     DESCRIPTION = NOM_INTL[req.getLocale()];
    //   }
    //   return {
    //     ...row,
    //     DESCRIPTION,
    //   };
    // });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des profils",
      result: {
        data: result,
        totalRecords: result.count,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

const findOneProfil = async (req, res) => {
  try {
    const { ID_ITEM } = req.params;
    const result = await Sidebar_items.findOne({
      where: {
        ID_ITEM,
      },
    });
    if (result) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Profil trouvé",
        result: result,
      });
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Profil non trouvé",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
      message: error
    });
  }
};

module.exports = {
  findAll,
  findOneProfil,
};
