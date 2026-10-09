const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Publication = sequelize.define(
   "publication",
   {
      ID_PUBLICATION: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      TITRE: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
      DESCRIPTION: {
         type: DataTypes.STRING(250),
         allowNull: false,
      },
      DATE_PUBLICATION: {
         type: DataTypes.DATE,
         allowNull: false,
      },
      PATH_PUBLICATION: {
         type: DataTypes.STRING(250),
         allowNull: false,
      },
      IS_ACTIF:{
            type: DataTypes.TINYINT(1),
            allowNull: false,
      },
      DATE_CREATION: {
         type: DataTypes.DATE,
         allowNull: false,
         defaultValue: DataTypes.NOW,
      },
   },
   {
      freezeTableName: true,
      tableName: "publication",
      timestamps: false,
   },
)

module.exports =Publication