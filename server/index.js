
const express = require("express")
const cors = require("cors")

const authRoutes = require("./routes/authRoutes")
const announcementRoutes = require("./routes/announcementRoutes")

const app = express()

const jwt = require("jsonwebtoken")

app.use(cors())
app.use(express.json())
app.use("/api/auth", authRoutes)

app.use("/api/announcements", announcementRoutes)




app.get("/", (req, res) => {
  res.send("Server Running")
})

app.listen(5000, () => {
  console.log("Server started")
})