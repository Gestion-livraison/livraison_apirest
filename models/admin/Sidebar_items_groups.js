const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize");




const Sidebar_items_groups = sequelize.define(
   "sidebar_items_groups",
   {
      ID_ITEM_GROUP: {
         type: DataTypes.INTEGER,
         primaryKey: true,
         autoIncrement: true,
         allowNull: false,
      },
      NOM_GROUP: {
         type: DataTypes.STRING(50),
         allowNull: false,
      },
      ICON: {
         type: DataTypes.TEXT,
         allowNull: true,
         defaultValue: null,
      },
   },
   {
      freezeTableName: true,
      tableName: "sidebar_items_groups",
      timestamps: false,
   },
)

module.exports = Sidebar_items_groups
