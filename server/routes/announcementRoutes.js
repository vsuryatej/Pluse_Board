const express = require("express")
const prisma = require("../prismaClient")
const authMiddleware = require("../middleware/authMiddleware")

const router = express.Router()

// CREATE ANNOUNCEMENT
router.post("/", authMiddleware, async (req, res) => {
  try {

    // Only AUTHORS can create
    if (req.user.role !== "AUTHOR") {
      return res.status(403).json({
        message: "Access denied"
      })
    }

    const {
      title,
      body,
      category,
      pinned,
      requiresAck
    } = req.body

    // Validation
    if (!title || !body) {
      return res.status(400).json({
        message: "Title and body required"
      })
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        body,
        category,
        pinned,
        requiresAck,
        authorId: req.user.id
      }
    })

    res.json(announcement)

  } catch (err) {
    console.log(err)

    res.status(500).json({
      message: "Server error"
    })
  }
})


// GET ALL PUBLISHED ANNOUNCEMENTS
router.get("/", authMiddleware, async (req, res) => {

  try {

    // QUERY PARAMETERS
    const {
      category,
      unread,
      unacknowledged,
      search,
      sortBy,
      order,
      page
    } = req.query

    // PAGINATION
    const pageNumber =
  Number(page) > 0
    ? Number(page)
    : 1
    const pageSize = 5

    const skip =
      (pageNumber - 1) * pageSize

    // FILTER CONDITIONS
    let whereConditions = {
      status: "PUBLISHED"
    }

    // CATEGORY FILTER
    if (category) {
      whereConditions.category = category
    }

    // SEARCH FILTER
    if (search) {
      whereConditions.OR = [

    {
      title: {
        contains: search
      }
    }

  ]
    }

    // SORTING
    let orderByConditions = []

    // PINNED ALWAYS FIRST
    orderByConditions.push({
      pinned: "desc"
    })

    // USER CHOSEN SORT
    if (sortBy === "title") {

      orderByConditions.push({
        title: order === "asc"
          ? "asc"
          : "desc"
      })

    } else {

      orderByConditions.push({
        publishedAt:
          order === "asc"
            ? "asc"
            : "desc"
      })

    }

    // DATABASE QUERY
    const announcements =
      await prisma.announcement.findMany({

        where: whereConditions,

        include: {

          author: true,

          reads: {
            where: {
              userId: req.user.id
            }
          },

          acknowledgments: {
            where: {
              userId: req.user.id
            }
          }

        },

        orderBy: orderByConditions,

        skip,

        take: pageSize

      })

    // ADD STATUS FLAGS
    let formattedAnnouncements =
      announcements.map((announcement) => {

        return {

          ...announcement,

          isRead:
            announcement.reads.length > 0,

          isAcknowledged:
            announcement.acknowledgments.length > 0

        }

      })

    // UNREAD FILTER
    if (unread === "true") {

      formattedAnnouncements =
        formattedAnnouncements.filter(
          (announcement) =>
            !announcement.isRead
        )

    }

    // UNACKNOWLEDGED FILTER
    if (unacknowledged === "true") {

      formattedAnnouncements =
        formattedAnnouncements.filter(
          (announcement) =>
            announcement.requiresAck &&
            !announcement.isAcknowledged
        )

    }

    // TOTAL COUNT
    const total =
      await prisma.announcement.count({
        where: whereConditions
      })

    res.json({

      page: pageNumber,

      totalPages:
        Math.ceil(total / pageSize),

      totalAnnouncements: total,

      announcements:
        formattedAnnouncements

    })

  } catch (err) {

    console.log(err)

    res.status(500).json({
      message: "Server error"
    })

  }

})

// GET SINGLE ANNOUNCEMENT
router.get("/:id", authMiddleware, async (req, res) => {

  try {

    const announcementId = parseInt(req.params.id)

    const announcement = await prisma.announcement.findUnique({

      where: {
        id: announcementId
      },

      include: {
        author: true
      }

    })

    if (!announcement) {
      return res.status(404).json({
        message: "Announcement not found"
      })
    }

    // ONLY PUBLISHED ANNOUNCEMENTS ACCESSIBLE
    if (announcement.status !== "PUBLISHED") {

      return res.status(403).json({
        message: "Not accessible"
      })

    }

    // AUTO CREATE READ RECORD
    await prisma.read.upsert({

      where: {

        userId_announcementId: {
          userId: req.user.id,
          announcementId: announcementId
        }

      },

      update: {},

      create: {
        userId: req.user.id,
        announcementId: announcementId
      }

    })

    res.json(announcement)

  } catch (err) {

    console.log(err)

    res.status(500).json({
      message: "Server error"
    })

  }

})


// ARCHIVE ANNOUNCEMENT
router.patch("/:id/archive", authMiddleware, async (req, res) => {

  try {

    const announcement = await prisma.announcement.findUnique({
      where: {
        id: parseInt(req.params.id)
      }
    })

    if (!announcement) {
      return res.status(404).json({
        message: "Not found"
      })
    }

    if (announcement.authorId !== req.user.id) {
      return res.status(403).json({
        message: "Access denied"
      })
    }

    const updated = await prisma.announcement.update({
      where: {
        id: announcement.id
      },
      data: {
        status: "ARCHIVED"
      }
    })

    res.json(updated)

  } catch {

    res.status(500).json({
      message: "Server error"
    })

  }

})


// ACKNOWLEDGE ANNOUNCEMENT
router.post("/:id/acknowledge", authMiddleware, async (req, res) => {

  try {

    const announcementId = parseInt(req.params.id)

    // FIND ANNOUNCEMENT
    const announcement = await prisma.announcement.findUnique({
      where: {
        id: announcementId
      }
    })

    if (!announcement) {
      return res.status(404).json({
        message: "Announcement not found"
      })
    }

    // MUST BE PUBLISHED
    if (announcement.status !== "PUBLISHED") {
      return res.status(403).json({
        message: "Cannot acknowledge unpublished announcement"
      })
    }

    // MUST REQUIRE ACKNOWLEDGMENT
    if (!announcement.requiresAck) {
      return res.status(400).json({
        message: "This announcement does not require acknowledgment"
      })
    }

    // CREATE ACKNOWLEDGMENT
    const acknowledgment = await prisma.acknowledgment.upsert({

      where: {

        userId_announcementId: {
          userId: req.user.id,
          announcementId: announcementId
        }

      },

      update: {},

      create: {
        userId: req.user.id,
        announcementId: announcementId
      }

    })

    res.json({
      message: "Acknowledged successfully",
      acknowledgment
    })

  } catch (err) {

    console.log(err)

    res.status(500).json({
      message: "Server error"
    })

  }

})

// GET ANNOUNCEMENT ANALYTICS
router.get("/:id/analytics", authMiddleware, async (req, res) => {

  try {

    const announcementId = parseInt(req.params.id)

    // FIND ANNOUNCEMENT
    const announcement = await prisma.announcement.findUnique({

      where: {
        id: announcementId
      },

      include: {
        reads: true,
        acknowledgments: true
      }

    })

    if (!announcement) {
      return res.status(404).json({
        message: "Announcement not found"
      })
    }

    // ONLY AUTHOR CAN VIEW ANALYTICS
    if (announcement.authorId !== req.user.id) {

      return res.status(403).json({
        message: "Access denied"
      })

    }

    // TOTAL USERS
    const totalUsers = await prisma.user.count()

    // READ COUNT
    const totalReads = announcement.reads.length

    // ACKNOWLEDGMENT COUNT
    const totalAcknowledgments =
      announcement.acknowledgments.length

    // PENDING ACKNOWLEDGMENTS
    const pendingAcknowledgments =
      totalUsers - totalAcknowledgments

    // READ PERCENTAGE
    const readPercentage =
      totalUsers > 0
        ? Math.round((totalReads / totalUsers) * 100)
        : 0

    // ACKNOWLEDGMENT PERCENTAGE
    const acknowledgmentPercentage =
      totalUsers > 0
        ? Math.round(
            (totalAcknowledgments / totalUsers) * 100
          )
        : 0

    res.json({

      announcementId,

      totalUsers,

      totalReads,

      totalAcknowledgments,

      pendingAcknowledgments,

      readPercentage,

      acknowledgmentPercentage

    })

  } catch (err) {

    console.log(err)

    res.status(500).json({
      message: "Server error"
    })

  }

})
module.exports = router