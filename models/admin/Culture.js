const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const culture = sequelize.define(
   "culture",
   {
      ID_CULTURE: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      DESCRIPTION: {
         type: DataTypes.STRING(50),
         allowNull: false,
      },
      ID_TYPE_CULTURE: {
         type: DataTypes.INTEGER,
         allowNull: false,
      },
      PATH_CULTURE: {
         type: DataTypes.STRING(250),
         allowNull: false,
      },
   },
   {
      freezeTableName: true,
      tableName: "culture",
      timestamps: false,
   },
)

module.exports = culture
