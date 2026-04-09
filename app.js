require("dotenv").config();
const http = require('http');
const express = require('express');
const {db} = require("./config/conn");
const app = express();
const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);
const {Pool} = require("pg");
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const multer = require("multer");
const passport = require("passport");
const axios = require("axios"); 
const cors = require("cors");
const { Server }= require("socket.io") ;
// const certPath = path.join(__dirname, './tidb.pem');
// const cert = fs.readFileSync(certPath)


app.use(methodOverride("_method"));
app.use(express.json({limit:'50mb'}));
app.use(express.urlencoded({limit:'50mb',extended: true }));

app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ['GET','PUT','PATCH','POST','DELETE','OPTIONS'],
  credentials: true, 
  allowedHeaders : ["Content-Type","Authorization"],
}));

app.set("trust proxy",1);

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET


const pool = new Pool({
  user: process.env.DBUSER,
  host: process.env.DBHOST,
  database: process.env.DBNAME,
  password: process.env.DBPASSWORD,
  port: process.env.DBPORT,
  connectionTimeoutMillis:5000, 
     idleTimeoutMillis: 10000,
    max : 10,
    ssl: {
        rejectUnauthorized: false
    },
});



const store = new pgSession({
  pool:pool,
  clearExpired: true,
  checkExpirationInterval: 900000, 
  expiration: 86400000,
  createTableIfMissing: true,
  schema: {
    tableName: "sessions",
    columnNames: {
      session_id: "session_id",
      expires: "expires",
      data: "data",
    },
  },
});


app.use(session({
    secret: process.env.SESSION,
    resave: false,
    saveUninitialized: false,
    store,
    cookie: { 
  secure: process.env.NODE_ENV === 'production',
    httpOnly: true, 
    sameSite: 'none',
    maxAge: 1000 * 60 * 60 * 24, 
 }
}));


app.use(passport.initialize());
app.use(passport.session());

passport.use(
    new GoogleStrategy(
      {
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: `http://localhost:3000/sellerauth/google/callback`,
        scope: ['profile', 'email','https://www.googleapis.com/auth/drive.file'],
      },
      
      async(accessToken, refreshToken, profile, done) => {
        const user={
          selleremail :profile.emails[0].value,
          sellerpic : profile.photos[0].value,
          sellername: profile.displayName,
          accessToken,
          refreshToken,
        }
        
        return done(null, user);
      }
     
    )
   
  );

  passport.serializeUser((user, done) => {
    done(null, user)
  })
  passport.deserializeUser((user, done) => {
    done(null, user)
  })


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname,'uploads')));
app.use(express.static(path.join(__dirname,'ids')));
app.use(express.static(path.join(__dirname,'selfies')));


const routerPath = path.join(__dirname, 'router');
fs.readdirSync(routerPath).forEach((file) => {
    if (file.endsWith('.js')) {
        const route = require(path.join(routerPath, file));
        const routePath = `/${file.replace('.js', '') === 'index' ? '' : file.replace('.js', '')}`;
        if (typeof route === 'function') { 
            app.use(routePath, route);
        } else {
            console.error(`Route file '${file}' does not export a valid router.`);
        }
    }
});

// app.use((err, req, res, next) => {
//     console.error(err.stack)
//     res.status(500).json({ message: err });

// });


const port = process.env.PORT || 3001;  //we using any port or 3000
const host = '0.0.0.0';

function startServer (app,port=3001) {
    const server = http.createServer(app);

    const io = new Server(server,{
    cors:{origin:`${process.env.BACKEND_URL}`}
    });

   app.set("io",io);

   io.on("connection",()=>{});

    server.listen(port,host);
    return server;
}


startServer(app,port)

module.exports = app;
