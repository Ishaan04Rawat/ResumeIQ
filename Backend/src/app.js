const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")

const app = express()

app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ extended: true, limit: "50mb" }))
app.use(cookieParser())

const allowedOrigins = [
    process.env.FRONTEND_URL,
    "http://localhost:5173",
    "http://localhost:5174"
].filter(Boolean)

const isAllowedLocalOrigin = (origin) => {
    return /^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
}

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || isAllowedLocalOrigin(origin)) {
            return callback(null, true)
        }
        return callback(new Error("Not allowed by CORS"))
    },
    credentials: true
}))

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")
const compareRouter = require("./routes/compare")
const builderRouter = require("./routes/builder")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)
app.use("/api/compare", compareRouter)
app.use("/api/builder", builderRouter)


app.use((err, req, res, next) => {
    if (err?.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            message: "Resume file is too large. Max allowed size is 5MB."
        })
    }

    if (err?.message) {
        return res.status(400).json({
            message: err.message
        })
    }

    return res.status(500).json({
        message: "Something went wrong."
    })
})


module.exports = app