
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Livraison API",
      version: "1.0.0",
      description: "Documentation de l'API de livraison",
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Serveur local",
      },
    ],
  },
  apis: ["./routes/**/*.js"],
};

module.exports = swaggerJsdoc(options);
