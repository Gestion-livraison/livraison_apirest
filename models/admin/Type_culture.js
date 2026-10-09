const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Type_culture = sequelize.define(
   "type_culture",
   {
      ID_TYPE_CULTURE: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      DESCRIPTION: {
         type: DataTypes.STRING(250),
         allowNull: false,
      },
   },
   {
      freezeTableName: true,
      tableName: "type_culture",
      timestamps: false,
   },
)

module.exports = Type_culture
