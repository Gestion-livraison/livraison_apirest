const jwt = require("jsonwebtoken");
const express = require("express");
const dotenv = require("dotenv");
const { query } = require("../utils/db");
const PROFILS = require("../constants/PROFILS");
const { DEFAULT_JWT_REFRESH_PRIVATE_KEY } = require("../config/app");
dotenv.config();
/**
 * Permet de modifier la requerte en verifiant l'access token et le refresh token
 * @param {express.Request} request
 * @param {express.Response} response
 * @param {express.NextFunction} next
 * @author darcydev <darcy@mediabox.bi>
 * @date 18/09/2023
 */
const bindUserWithRefreshToken = (request, response, next) => {
  // console.log({ device: request.device.parser.get_type() })
  const bearer = request.headers.authorization;
  const bearerToken = bearer && bearer.split(" ")[1];
  const accessToken = bearerToken;
  const refreshToken = request.headers["x-refresh-token"];
  if (accessToken) {
    jwt.verify(
      accessToken,
      process.env.JWT_PRIVATE_KEY,
      async (error, user) => {
        if (user) {
          var freshUser;
          if (user.ID_PROFIL == PROFILS.chauffeur) {
            freshUser = (
              await query(
                "SELECT ID_DRIVER FROM drivers WHERE ID_DRIVER = ? AND IS_ACTIVE = 1",
                [user.user]
              )
            )[0];
          } else if (user.ID_PROFIL == PROFILS.client) {
            freshUser = (
              await query(
                "SELECT ID_RIDER FROM riders WHERE ID_RIDER = ? AND IS_ACTIVE = 1",
                [user.user]
              )
            )[0];
          } else if (user.ID_PROFIL == PROFILS.admin) {
            freshUser = (
              await query(
                "SELECT ID_UTILISATEUR FROM utilisateurs WHERE ID_UTILISATEUR = ? AND IS_ACTIF = 1",
                [user.user]
              )
            )[0];
          }
          if (freshUser) {
            if (refreshToken) {
              jwt.verify(
                refreshToken,
                process.env.JWT_REFRESH_PRIVATE_KEY ||
                  DEFAULT_JWT_REFRESH_PRIVATE_KEY,
                async (refreshError, refreshData) => {
                  if (refreshData) {
                    var isValidRefreshToken, userId;
                    if (user.ID_PROFIL == PROFILS.chauffeur) {
                      isValidRefreshToken = (
                        await query(
                          "SELECT ID_NOTIFICATION_TOKEN FROM driver_notification_tokens WHERE REFRESH_TOKEN = ? AND IS_ACTIVE = 1",
                          [refreshToken]
                        )
                      )[0];
                      userId = freshUser.ID_DRIVER;
                    } else if (user.ID_PROFIL == PROFILS.client) {
                      isValidRefreshToken = (
                        await query(
                          "SELECT ID_NOTIFICATION_TOKEN FROM rider_notification_tokens WHERE REFRESH_TOKEN = ? AND IS_ACTIVE = 1",
                          [refreshToken]
                        )
                      )[0];
                      userId = freshUser.ID_RIDER;
                    } else if (user.ID_PROFIL == PROFILS.admin) {
                      isValidRefreshToken = (
                        await query(
                          "SELECT ID_UTILISATEUR_TOKEN FROM utilisateurs_tokens WHERE REFRESH_TOKEN = ? AND IS_ACTIVE = 1",
                          [refreshToken]
                        )
                      )[0];
                      userId = freshUser.ID_UTILISATEUR;
                    }
                    if (isValidRefreshToken && userId) {
                      request.userId = userId;
                      request.authStatus = "OK";
                      next();
                    } else {
                      request.authStatus = "INVALID_REFRESH_TOKEN";
                      next();
                    }
                  } else {
                    request.authStatus = "INVALID_REFRESH_TOKEN";
                    next();
                  }
                }
              );
            } else {
              next();
              request.authStatus = "MISSING_REFRESH_TOKEN";
            }
          } else {
            next();
            request.authStatus = "INVALID_USER";
          }
        } else {
          request.authStatus = "INVALID_ACCESS_TOKEN";
          next();
        }
      }
    );
  } else {
    request.authStatus = "MISSING_ACCESS_TOKEN";
    next();
  }
};
module.exports = bindUserWithRefreshToken;
