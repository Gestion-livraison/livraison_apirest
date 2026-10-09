const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Categorie_poisson = sequelize.define(
   "Categorie_poisson",
   {
      ID_CATEGORIE: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      DESCRIPTION: {
         type: DataTypes.STRING(50),
         allowNull: false,
      },
      PATH_CATEGORIE: {
         type: DataTypes.STRING(250),
         allowNull: false,
      },
   },
   {
      freezeTableName: true,
      tableName: "categorie_poisson",
      timestamps: false,
   },
)

module.exports = Categorie_poisson
