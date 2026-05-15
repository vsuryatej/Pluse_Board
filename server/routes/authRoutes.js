const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

const prisma = require("../prismaClient")


const router = express.Router()

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body

    const existing = await prisma.user.findUnique({
      where: { email }
    })

    if (existing) {
      return res.status(400).json({
        message: "Email already exists"
      })
    }

    const hashed = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
      }
    })

    res.json(user)
  } catch (err) {
    res.status(500).json(err)
  }
})

router.post("/login", async (req, res) => {
  const { email, password } = req.body

  const user = await prisma.user.findUnique({
    where: { email }
  })

  if (!user) {
    return res.status(400).json({
      message: "Invalid credentials"
    })
  }

  const valid = await bcrypt.compare(password, user.password)

  if (!valid) {
    return res.status(400).json({
      message: "Invalid credentials"
    })
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role
    },
    "secretkey"
  )

  res.json({
    token,
    user
  })
})

module.exports = router