const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Statut = sequelize.define(
   "Statut",
   {
      ID_STATUT: {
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
      tableName: "statut",
      timestamps: false,
   },
)

module.exports = Statut
