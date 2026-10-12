const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Typeproduits = sequelize.define(
   "Typeproduits",
   {
      ID_TYPE_PRODUITS: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      DESCRIPTION: {
         type: DataTypes.STRING(50),
         allowNull: false,
      },

   },
   {
      freezeTableName: true,
      tableName: "type_produits",
      timestamps: false,
   },
)

module.exports = Typeproduits
