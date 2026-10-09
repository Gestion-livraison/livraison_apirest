const express = require("express");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const { Op, where } = require("sequelize");
const Profil = require("../../models/admin/Profils");
const Sidebar_items = require("../../models/admin/Sidebar_items");
const Sidebar_items_groups = require("../../models/admin/Sidebar_items_groups");

/**
 * Fonction pour creer un item du sideBar du groupe
 * @date  27/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const createSidebarItem = async (req, res) => {
  try {
    const { ID_ITEM_GROUP, NOM, NOM_INTL, LIEN } = req.body;
    const data = { ...req.body };
    const validation = new Validation(
      data,
      {
        // ID_ITEM_GROUP: {
        //   required: true,
        //   alpha: true,
        // },
        NOM: {
          required: true,
          alpha: true,
          length: [1, 50],
        },
        NOM_INTL: {
          alpha: true,
        },
        LIEN: {
          alpha: true,
        },
      },
      {
        // ID_ITEM_GROUP: {
        //   required: "Ce champ est obligatoire",
        //   alpha:
        //     "Ce champ doit contenir uniquement des caractères alphanumériques.",
        // },
        NOM: {
          required: "Ce champ est obligatoire",
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
          length:
            "L'item du sidebar doit contenir les caractères compris entre 1 et 50",
        },
        NOM_INTL: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
        LIEN: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
      }
    );
    await validation.run();
    const isValid = await validation.isValidate();
    if (!isValid) {
      const errors = await validation.getErrors();
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation de données",
        result: errors,
      });
    }
    const result = await Sidebar_items.create({
      ID_ITEM_GROUP,
      NOM,
      NOM_INTL,
      LIEN,
    });

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "L'item du sidebar a ete cree avec succes",
      result: result,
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
/**
 * Fonction pour creer un item du sideBar
 * @date  27/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const createItem = async (req, res) => {
  try {
    const { NOM, NOM_INTL, LIEN, 	ICON_PATH } = req.body;
    const data = { ...req.body };
    const validation = new Validation(
      data,
      {
        NOM: {
          required: true,
          alpha: true,
          length: [1, 50],
        },
        NOM_INTL: {
          alpha: true,
        },
        LIEN: {
          alpha: true,
        },
      },
      {
        NOM: {
          required: "Ce champ est obligatoire",
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
          length:
            "L'item du sidebar doit contenir les caractères compris entre 1 et 50",
        },
        NOM_INTL: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
        LIEN: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
      }
    );
    await validation.run();
    const isValid = await validation.isValidate();
    if (!isValid) {
      const errors = await validation.getErrors();
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation de données",
        result: errors,
      });
    }
    const result = await Sidebar_items.create({
      NOM,
      NOM_INTL,
      LIEN,
      ICON_PATH
    });

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "L'item du  a ete cree avec succes",
      result: result,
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

/**
 * Fonction pour afficher les items du sideBar group
 * @date  27/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const findAll = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search } = req.query;

    const defaultSortField = "NOM_GROUP";
    const defaultSortDirection = "DESC";
    const sortColumns = {
      sidebar_items_groups: {
        as: "sidebar_items_groups",
        fields: {
          ID_ITEM_GROUP: "sidebar_items_groups.ID_ITEM_GROUP",
          NOM_GROUP: "NOM_GROUP",
          NOM_GROUP_INTL: "NOM_GROUP_INTL",
        },
      },
      sidebar_items: {
        as: "sidebar_items",
        fields: {
          NOM: "NOM",
          NOM_INTL: "NOM_INTL",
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
      orderColumn = sortColumns.sidebar_items_groups.fields.NOM_GROUP;
      sortModel = {
        model: "sidebar_items_groups",
        as: sortColumns.sidebar_items_groups,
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
    const globalSearchColumns = [
      "NOM_GROUP",
      "NOM_GROUP_INTL",
      //   "$sidebar_items.NOM_INTL$", "$sidebar_items.LIEN$", "$sidebar_items.NOM$"
    ];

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
const result2 = await Sidebar_items_groups.findAndCountAll()
    const result = await Sidebar_items_groups.findAndCountAll({
      limit: parseInt(rows),
      offset: parseInt(first),
      order: [[sortModel, orderColumn, orderDirection]],
      where: {
        [Op.and]: [globalSearchWhereLike],
      },
      include: [
        {
          model: Sidebar_items,
          as: "sidebar_items",
          required: false,
        },
      ],
    });
    const data = result.rows.map((rowsObject) => {
      const row = rowsObject.toJSON();
      const NOM_GROUP_INTL = row.NOM_GROUP_INTL
        ? JSON.parse(row.NOM_GROUP_INTL)
        : null;
      var NOM_GROUP = row.NOM_GROUP;
      if (NOM_GROUP_INTL && NOM_GROUP_INTL[req.getLocale()]) {
        NOM_GROUP = NOM_GROUP_INTL[req.getLocale()];
      }

      if (row.sidebar_items) {
        const NOM_INTL = row.sidebar_items.NOM_INTL
          ? JSON.parse(row.sidebar_items.NOM_INTL)
          : null;
        var NOM = row.sidebar_items.NOM;
        if (NOM_INTL && NOM_INTL[req.getLocale()]) {
          NOM = NOM_INTL[req.getLocale()];
        }
      }
      return {
        ...row,
        NOM_GROUP,
        sidebar_items: [...row.sidebar_items, NOM],
      };
    });
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des items du sidebar",
      result: {
        data,
        totalRecords: result2.count,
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
/**
 * Fonction pour afficher les items
 * @date  27/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const findAllItems = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search } = req.query;

    const defaultSortField = "NOM";
    const defaultSortDirection = "DESC";
    const sortColumns = {
      sidebar_items_groups: {
        as: "sidebar_items_groups",
        fields: {
          ID_ITEM_GROUP: "sidebar_items_groups.ID_ITEM_GROUP",
          NOM: "NOM_GROUP",
          NOM_INTL: "NOM_GROUP_INTL",
        },
      },
      sidebar_items: {
        as: "sidebar_items",
        fields: {
          NOM: "NOM",
          NOM_INTL: "NOM_INTL",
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
      orderColumn = sortColumns.sidebar_items_groups.fields.NOM;
      sortModel = {
        model: "sidebar_items_groups",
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
    const globalSearchColumns = [
      "NOM",
      //   "$sidebar_items.NOM_INTL$", "$sidebar_items.LIEN$", "$sidebar_items.NOM$"
    ];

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
      limit: parseInt(rows),
      offset: parseInt(first),
      order: [[sortModel, orderColumn, orderDirection]],
      where: {
        [Op.and]: [
          globalSearchWhereLike,
          { ID_ITEM_GROUP: null }
        ],
      },
      include: [
        {
          model: Sidebar_items_groups,
          as: "sidebar_items_groups",
          required: false,
        },
      ],
    });
    const data = result.rows.map((rowsObject) => {
      const row = rowsObject.toJSON();
      const NOM_INTL = row.NOM_INTL
        ? JSON.parse(row.NOM_INTL)
        : null;
      var NOM = row.NOM;
      if (NOM_INTL && NOM_INTL[req.getLocale()]) {
        NOM = NOM_INTL[req.getLocale()];
      }
      return {
        ...row,
        NOM,
      };
    });
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des items",
      result: {
        data,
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

/**
 * Fonction pour supprimer un groupe d'item du sideBar
 * @date  28/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const deleteItems = async (req, res) => {
  try {
    const { ids } = req.body;
    const itemsIds = JSON.parse(ids);
    await Sidebar_items_groups.destroy({
      where: {
        ID_ITEM_GROUP: {
          [Op.in]: itemsIds,
        },
      },
    });
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les elements ont ete supprimer avec success",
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

/**
 * Fonction pour recuperer un groupe d'item du sideBar
 * @date  28/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const findOneItemGroup = async (req, res) => {
  try {
    const { ID_ITEM_GROUP } = req.params;
    const result = await Sidebar_items_groups.findOne({
      where: {
        ID_ITEM_GROUP,
      },
    });
    if (result) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Groupe item trouvé",
        result: result,
      });
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Groupe item non trouvé",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * Fonction pour creer un groupe d'item du sideBar
 * @date  28/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const createSidebarItemGroup = async (req, res) => {
  try {
    const { NOM_GROUP, NOM_GROUP_INTL, ICON } = req.body;
    const data = { ...req.body };
    const validation = new Validation(
      data,
      {
        NOM_GROUP: {
          required: true,
          alpha: true,
          length: [1, 50],
        },
        NOM_GROUP_INTL: {
          alpha: true,
        },
        ICON: {
          alpha: true,
        },
      },
      {
        NOM_GROUP: {
          required: "Ce champ est obligatoire",
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
          length:
            "L'item du sidebar doit contenir les caractères compris entre 1 et 50",
        },
        NOM_GROUP_INTL: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
        ICON: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
      }
    );
    await validation.run();
    const isValid = await validation.isValidate();
    if (!isValid) {
      const errors = await validation.getErrors();
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation de données",
        result: errors,
      });
    }
    const result = await Sidebar_items_groups.create({
      NOM_GROUP,
      NOM_GROUP_INTL: NOM_GROUP_INTL ? NOM_GROUP_INTL : null,
      ICON: ICON ? ICON : null,
    });

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "Le groupe d'item du sidebar a ete cree avec succes",
      result: result,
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

/**
 * Fonction pour modifier un groupe d'item du sideBar
 * @date  28/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const updateSidebarItemGroup = async (req, res) => {
  try {
    const { ID_ITEM_GROUP } = req.params;
    const { NOM_GROUP, NOM_GROUP_INTL, ICON } = req.body;
    const data = { ...req.body };
    const validation = new Validation(
      data,
      {
        NOM_GROUP: {
          required: true,
          alpha: true,
          length: [1, 50],
        },
        NOM_GROUP_INTL: {
          alpha: true,
        },
        ICON: {
          alpha: true,
        },
      },
      {
        NOM_GROUP: {
          required: "Ce champ est obligatoire",
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
          length:
            "L'item du sidebar doit contenir les caractères compris entre 1 et 50",
        },
        NOM_GROUP_INTL: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
        ICON: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
      }
    );
    await validation.run();
    const isValid = await validation.isValidate();
    if (!isValid) {
      const errors = await validation.getErrors();
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation de données",
        result: errors,
      });
    }
    const result = await Sidebar_items_groups.update(
      {
        NOM_GROUP,
        NOM_GROUP_INTL: NOM_GROUP_INTL ? NOM_GROUP_INTL : null,
        ICON: ICON ? ICON : null,
      },
      {
        where: {
          ID_ITEM_GROUP: ID_ITEM_GROUP,
        },
      }
    );

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "Le groupe d'item du sidebar a ete modifie avec succes",
      result: result,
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

/**
 * Fonction pour supprimer un item du sideBar
 * @date  28/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const deleteItemsSideBar = async (req, res) => {
  try {
    const { ids } = req.body;
    const itemsIds = JSON.parse(ids);
    await Sidebar_items.destroy({
      where: {
        ID_ITEM: {
          [Op.in]: itemsIds,
        },
      },
    });
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les elements ont ete supprimer avec success",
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

/**
 * Fonction pour modifier un item du sideBar
 * @date  28/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const updateSidebarItem = async (req, res) => {
  try {
    const { ID_ITEM } = req.params;
    const { ID_ITEM_GROUP, NOM, NOM_INTL, LIEN } = req.body;
    const data = { ...req.body };
    const validation = new Validation(
      data,
      {
        // ID_ITEM_GROUP: {
        //   required: true,
        //   alpha: true,
        // },
        NOM: {
          required: true,
          alpha: true,
          length: [1, 50],
        },
        NOM_INTL: {
          alpha: true,
        },
        LIEN: {
          alpha: true,
        },
      },
      {
        // ID_ITEM_GROUP: {
        //   required: "Ce champ est obligatoire",
        //   alpha:
        //     "Ce champ doit contenir uniquement des caractères alphanumériques.",
        // },
        NOM: {
          required: "Ce champ est obligatoire",
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
          length:
            "L'item du sidebar doit contenir les caractères compris entre 1 et 50",
        },
        NOM_INTL: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
        LIEN: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
      }
    );
    await validation.run();
    const isValid = await validation.isValidate();
    if (!isValid) {
      const errors = await validation.getErrors();
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation de données",
        result: errors,
      });
    }
    const result = await Sidebar_items.update(
      {
        ID_ITEM_GROUP: ID_ITEM_GROUP ? ID_ITEM_GROUP: null,
        NOM,
        NOM_INTL,
        LIEN,
      },
      {
        where: {
          ID_ITEM: ID_ITEM,
        },
      }
    );

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "L'item du sidebar a ete modifie avec succes",
      result: result,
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
/**
 * Fonction pour modifier un item
 * @date  28/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const updateItem = async (req, res) => {
  try {
    const { ID_ITEM } = req.params;
    const { ID_ITEM_GROUP, NOM, NOM_INTL, LIEN, ICON_PATH } = req.body;
    const data = { ...req.body };
    const validation = new Validation(
      data,
      {
       
        NOM: {
          required: true,
          alpha: true,
          length: [1, 50],
        },
        NOM_INTL: {
          alpha: true,
        },
        LIEN: {
          alpha: true,
        },
      },
      {
       
        NOM: {
          required: "Ce champ est obligatoire",
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
          length:
            "L'item du sidebar doit contenir les caractères compris entre 1 et 50",
        },
        NOM_INTL: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
        LIEN: {
          alpha:
            "Ce champ doit contenir uniquement des caractères alphanumériques.",
        },
      }
    );
    await validation.run();
    const isValid = await validation.isValidate();
    if (!isValid) {
      const errors = await validation.getErrors();
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation de données",
        result: errors,
      });
    }
    const result = await Sidebar_items.update(
      {
        ID_ITEM_GROUP: ID_ITEM_GROUP ? ID_ITEM_GROUP: null,
        NOM,
        NOM_INTL,
        LIEN,
        ICON_PATH: ICON_PATH ? ICON_PATH: null,
      },
      {
        where: {
          ID_ITEM: ID_ITEM,
        },
      }
    );

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "L'item a ete modifie avec succes",
      result: result,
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

/**
 * Fonction pour recuperer un item du sideBar
 * @date  28/06/2024
 * @param {express.Request} req
 * @param {express.Response} res
 * @author Jospin BA <jospin@mediabox.bi>
 */

const findOneItem = async (req, res) => {
  try {
    const { ID_ITEM } = req.params;
    const result = await Sidebar_items.findOne({
      include: {
        model: Sidebar_items_groups,
        as: "sidebar_items_groups",
        attributes: ["ID_ITEM_GROUP", "NOM_GROUP"],
        required: false,
      },
      where: {
        ID_ITEM,
      },
    });
    if (result) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Item trouvé",
        result: result,
      });
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Item non trouvé",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

module.exports = {
  createSidebarItem,
  findAll,
  deleteItems,
  findOneItemGroup,
  createSidebarItemGroup,
  updateSidebarItemGroup,
  deleteItemsSideBar,
  updateSidebarItem,
  updateItem,
  findOneItem,
  findAllItems,
  createItem
};
