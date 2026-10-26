const express = require("express")
const https = require("https")
const http = require("http")
const fs = require("fs")
const dotenv = require("dotenv")
const path = require("path")
const cors = require("cors")
const fileUpload = require("express-fileupload")
const RESPONSE_CODES = require("./constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("./constants/RESPONSE_STATUS")
const app = express()
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swagger");
// Load environment variables
dotenv.config({ path: path.join(__dirname, "./.env") })

const { Server } = require("socket.io")
const authRouter = require("./routes/auth/authRouter")
const adminRouter = require("./routes/admin/adminRouter")
const dashboardRouter = require("./routes/dashboard/dashboardRouter")
const messageRouter = require("./routes/message/messageRouter")
const bindUserWithRefreshToken = require("./middlewares/bindUserWithRefreshToken")
const handleSocketEvents = require("./socket")
const requireAuth = require("./middlewares/requireAuth")
const i18n = require("i18n")
const { ALLOWED_ORIGINS } = require("./config/app")

// i18n configuration
i18n.configure({
   locales: ["fr", "en"],
   defaultLocale: "fr",
   retryInDefaultLocale: true,
   directory: path.join(__dirname, "/config/lang"),
   header: "accept-language",
   queryParameter: "lang",
   autoReload: process.env.NODE_ENV != "TEST",
   syncFiles: false,
   updateFiles: false,
})

app.use(i18n.init)

// CORS configuration
// Production CORS (uncomment for production)
// var corsOptions = {
//    origin: function (origin, callback) {
//       if (!origin || (origin && ALLOWED_ORIGINS.indexOf(origin) !== -1)) {
//          callback(null, true)
//       } else {
//          callback(new Error("Not allowed by CORS"))
//       }
//    },
// }
// app.use(cors(corsOptions))

// Development CORS (disable for production)
app.use(
  cors({
    origin: "*",
  })
);

// App configuration
app.set("view engine", "ejs")
app.use(express.static(__dirname + "/public"))
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(fileUpload())

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument)
);
// Global middleware
app.all("*", bindUserWithRefreshToken)

// Routes
// Mobile routes
app.use("/auth", authRouter)
app.use("/dashboard", requireAuth, dashboardRouter)
app.use("/message", requireAuth, messageRouter)

// Admin web routes
app.use("/admin", adminRouter)

// 404 handler - must be last
app.all("*", (req, res) => {
   try {
      res.status(RESPONSE_CODES.NOT_FOUND || 404).json({
         statusCode: RESPONSE_CODES.NOT_FOUND || 404,
         httpStatus: RESPONSE_STATUS.NOT_FOUND || "NOT_FOUND",
         message: "Route non trouvée",
         result: [],
      })
   } catch (error) {
      console.error("Error in 404 handler:", error)
      res.status(404).json({
         statusCode: 404,
         httpStatus: "NOT_FOUND",
         message: "Route non trouvée",
         result: [],
      })
   }
})

// Server configuration
const PORT = process.env.PORT || 3000
const isHttps = process.env.ENABLE_HTTPS == 1
var server

try {
   if (isHttps) {
      // HTTPS server
      const keyPath = process.env.SSL_KEY_PATH || "/var/www/html/api/https/privkey.pem"
      const certPath = process.env.SSL_CERT_PATH || "/var/www/html/api/https/fullchain.pem"
      
      if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
         console.error("SSL certificate files not found. Falling back to HTTP server.")
         server = http.createServer(app)
      } else {
         var options = {
            key: fs.readFileSync(keyPath),
            cert: fs.readFileSync(certPath),
         }
         server = https.createServer(options, app)
         console.log("HTTPS server created")
      }
   } else {
      // HTTP server
      server = http.createServer(app)
      console.log("HTTP server created")
   }
} catch (error) {
   console.error("Error creating server:", error)
   server = http.createServer(app)
   console.log("Fallback to HTTP server")
}

// Socket.IO configuration
const io = new Server(server, {
   cors: { 
      origin: "*", 
      methods: ["GET", "POST"] 
   },
})

// Socket event handlers
try {
   handleSocketEvents(io)
   
   io.on("connection", (socket) => {
      console.log("User connected:", socket.id)
      
      socket.on("disconnect", () => {
         console.log("User disconnected:", socket.id)
      })
   })
} catch (error) {
   console.error("Error setting up socket events:", error)
}

// Make io available to the app
app.io = io

// Global error handler
app.use((error, req, res, next) => {
   console.error("Global error handler:", error)
   
   if (res.headersSent) {
      return next(error)
   }
   
   res.status(500).json({
      statusCode: 500,
      httpStatus: "INTERNAL_SERVER_ERROR",
      message: "Une erreur interne s'est produite",
      result: [],
   })
})




// Start server
// const startServer = () => {
//    server.listen(PORT, () => {
//       console.log(`Server is running on port ${PORT}`)
//       console.log(`Protocol: ${isHttps ? 'HTTPS' : 'HTTP'}`)
//       console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
//    }).on('error', (err) => {
//       if (err.code === 'EADDRINUSE') {
//          console.error(`Port ${PORT} is already in use`)
//          console.log(`Trying to find and kill process on port ${PORT}...`)
         
//          // Try to find alternative port
//          const altPort = PORT + 1
//          console.log(`Trying alternative port ${altPort}...`)
         
//          server.listen(altPort, () => {
//             console.log(`Server started on alternative port ${altPort}`)
//          }).on('error', (altErr) => {
//             console.error(`Alternative port ${altPort} also in use:`, altErr.message)
//             console.error('Please manu stop other processes or use a different port')
//             process.exit(1)
//          })
//       } else {
//          console.error('Server error:', err)
//          process.exit(1)
//       }
//    })
// }

// // Graceful shutdown
// process.on('SIGTERM', () => {
//    console.log('SIGTERM received, shutting down gracefully')
//    server.close(() => {
//       console.log('Server closed')
//       process.exit(0)
//    })
// })

// process.on('SIGINT', () => {
//    console.log('SIGINT received, shutting down gracefully')
//    server.close(() => {
//       console.log('Server closed')
//       process.exit(0)
//    })
// })

// // Handle uncaught exceptions
// process.on('uncaughtException', (err) => {
//    console.error('Uncaught Exception:', err)
//    process.exit(1)
// })

// process.on('unhandledRejection', (reason, promise) => {
//    console.error('Unhandled Rejection at:', promise, 'reason:', reason)
//    process.exit(1)
// })

// Start the server
//startServer()


module.exports = server
