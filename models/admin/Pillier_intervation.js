const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Pillier_intervation = sequelize.define(
   "pilier_intervation",
   {
      ID_PILLIER: {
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
      tableName: "pilier_intervation",
      timestamps: false,
   },
)

module.exports = Pillier_intervation
