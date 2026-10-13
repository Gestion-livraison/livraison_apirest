const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Vehicule_etat = sequelize.define(
   "Vehicule_etat",
   {
      ID_ETAT: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      DESCRIPTION: {
         type: DataTypes.STRING(70),
         allowNull: false,
      },
      ICON_ETAT: {
         type: DataTypes.STRING(50),
         allowNull: false,
      },
   },
   {
      freezeTableName: true,
      tableName: "voiture_etat",
      timestamps: false,
   },
)

module.exports = Vehicule_etat
