const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../../utils/sequerize");
const Sidebar_items_groups = require("./Sidebar_items_groups");
const Profil_sidebar_items = require("./Profil_sidebar_items");

/**
 * fonction model pour sidebar_items
 * @author Jospin BA<jospin@mediabox.bi>
 * @date 27/06/2024
 * @returns
 */

const Sidebar_items = sequelize.define(
  "sidebar_items",
  {
    ID_ITEM: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    ID_ITEM_GROUP: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
    },

    NOM: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: null,
    },
    // NOM_INTL: {
    //   type: DataTypes.TEXT,
    //   allowNull: true,
    //   defaultValue: null,
    // },

    LIEN: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    ICON_PATH: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    freezeTableName: true,
    tableName: "sidebar_items",
    timestamps: false,
  }
);

Sidebar_items.belongsTo(Sidebar_items_groups, {
  as: "sidebar_group",
  foreignKey: "ID_ITEM_GROUP",
});

// Sidebar_items_groups.hasMany(Sidebar_items, {
//   foreignKey: "ID_ITEM_GROUP",
//   as: "sidebar_items",
// });
Sidebar_items.belongsTo(Sidebar_items_groups, {
  as: "sidebar_items_groups",
  foreignKey: "ID_ITEM_GROUP",
});

module.exports = Sidebar_items;
