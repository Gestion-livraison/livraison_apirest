const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")
const Profil_sidebar_items = require("./Profil_sidebar_items")

const Profil = sequelize.define(
   "profil",
   {
      ID_PROFIL: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      DESCRIPTION: {
         type: DataTypes.STRING(250),
         allowNull: false,
      },
      IS_ACTIF: {
         type: DataTypes.INTEGER,
         allowNull: false,
         defaultValue: 1,
      },
   },
   {
      freezeTableName: true,
      tableName: "profil",
      timestamps: false,
   },
)

// First association pair
Profil_sidebar_items.belongsTo(Profil, {
   as: "profile_item",
   foreignKey: "ID_PROFIL",
})

Profil.hasMany(Profil_sidebar_items, {
   as: "profil_sidebar_items",
   foreignKey: "ID_PROFIL",
})

module.exports = Profil