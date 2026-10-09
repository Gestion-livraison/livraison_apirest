const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize");
const Sidebar_items = require("./Sidebar_itemsold")
// const Profil = require("./Profil");

/**
 * fonction model pour Profil_sidebar_items
 * @author Jospin BA<jospin@mediabox.bi>
 * @date 27/06/2024
 * @returns
 */

const Profil_sidebar_items = sequelize.define(
   "profil_sidebar_items",
   {
      ID_PROFIL_ITEM: {
         type: DataTypes.INTEGER,
         primaryKey: true,
         autoIncrement: true,
         allowNull: false,
      },
      ID_PROFIL: {
         type: DataTypes.INTEGER,
         allowNull: false,
      },
      ID_ITEM: {
         type: DataTypes.INTEGER,
         allowNull: false,
      },
      CAN_READ: {
         type: DataTypes.TINYINT(1),
         allowNull: false,
         defaultValue: 0,
      },
      CAN_CREATE: {
         type: DataTypes.TINYINT(1),
         allowNull: false,
         defaultValue: 0,
      },
      CAN_DELETE: {
         type: DataTypes.TINYINT(1),
         allowNull: false,
         defaultValue: 0,
      },
      CAN_PROCESS: {
         type: DataTypes.TINYINT(1),
         allowNull: false,
         defaultValue: 0,
      },
   },
   {
      freezeTableName: true,
      tableName: "profil_sidebar_items",
      timestamps: false,
   },
)

// // Set up associations
// Profil_sidebar_items.belongsTo(Sidebar_items, {
//    as: "sidebar_item",
//    foreignKey: "ID_ITEM",
// })

Sidebar_items.hasMany(Profil_sidebar_items, {
   as: "sidebar_profils",
   foreignKey: "ID_ITEM",
})

module.exports = Profil_sidebar_items
