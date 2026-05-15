import { useEffect, useState }
  from "react"

import api from "../services/api"

function Dashboard() {
  
  const [announcements,
    setAnnouncements] =
      useState([])

  const [search, setSearch] =
  useState("")

const [category, setCategory] =
  useState("")

const [unread, setUnread] =
  useState(false)

const [unacknowledged,
  setUnacknowledged] =
    useState(false)

const [page, setPage] =
  useState(1)

const [totalPages,
  setTotalPages] =
    useState(1)

const [sortBy, setSortBy] =
  useState("publishedAt")

const [order, setOrder] =
  useState("desc")

 const fetchAnnouncements =
  async () => {

    try {

      const response =
        await api.get(
          "/announcements",
          {
            params: {
              search,
              category,
              unread,
              unacknowledged,
              page,
              sortBy,
              order
            }
          }
        )

      setAnnouncements(
        response.data.announcements
      )

      setTotalPages(
        response.data.totalPages
      )

    } catch (err) {

      console.log(err)

    }

  }

 useEffect(() => {

  fetchAnnouncements()

}, [
  search,
  category,
  unread,
  unacknowledged,
  page,
  sortBy,
  order
])
  const logout = () => {

    localStorage.removeItem("token")
    localStorage.removeItem("user")

    window.location.href = "/"

  }

  return (

    <div
      className="
      min-h-screen
      bg-gray-100
      p-10
      "
    >

      {/* HEADER */}

      <div
        className="
        flex
        justify-between
        items-center
        mb-10
        "
      >

        <h1
          className="
          text-4xl
          font-bold
          "
        >
          PulseBoard
        </h1>

        <button
          onClick={logout}
          className="
          bg-red-500
          text-white
          px-5
          py-2
          rounded-lg
          "
        >
          Logout
        </button>

      </div>

    {/* FILTERS */}

<div
  className="
  bg-white
  rounded-2xl
  p-6
  shadow-lg
  mb-8
  "
>

  <div
    className="
    grid
    md:grid-cols-4
    gap-4
    "
  >

    {/* SEARCH */}

    <input
      type="text"
      placeholder="Search title..."
      value={search}
      onChange={(e) =>
        setSearch(e.target.value)
      }
      className="
      p-3
      border
      rounded-lg
      "
    />

    {/* CATEGORY */}

    <select
      value={category}
      onChange={(e) =>
        setCategory(e.target.value)
      }
      className="
      p-3
      border
      rounded-lg
      "
    >

      <option value="">
        All Categories
      </option>

      <option value="IT">
        IT
      </option>

      <option value="HR">
        HR
      </option>

      <option value="COMPANY">
        Company
      </option>

      <option value="ENGINEERING">
        Engineering
      </option>

    </select>

    {/* SORT */}

    <select
      value={sortBy}
      onChange={(e) =>
        setSortBy(e.target.value)
      }
      className="
      p-3
      border
      rounded-lg
      "
    >

      <option value="publishedAt">
        Sort by Date
      </option>

      <option value="title">
        Sort by Title
      </option>

    </select>

    {/* ORDER */}

    <select
      value={order}
      onChange={(e) =>
        setOrder(e.target.value)
      }
      className="
      p-3
      border
      rounded-lg
      "
    >

      <option value="desc">
        Descending
      </option>

      <option value="asc">
        Ascending
      </option>

    </select>

  </div>

  {/* CHECKBOXES */}

  <div
    className="
    flex
    gap-6
    mt-5
    "
  >

    <label
      className="
      flex
      items-center
      gap-2
      "
    >

      <input
        type="checkbox"
        checked={unread}
        onChange={() =>
          setUnread(!unread)
        }
      />

      Unread Only

    </label>

    <label
      className="
      flex
      items-center
      gap-2
      "
    >

      <input
        type="checkbox"
        checked={unacknowledged}
        onChange={() =>
          setUnacknowledged(
            !unacknowledged
          )
        }
      />

      Unacknowledged Only

    </label>

  </div>

</div>
      {/* ANNOUNCEMENTS */}


      <div
        className="
        grid
        gap-5
        "
      >

        {
          announcements?.map(
            (announcement) => (

            <div
              key={announcement.id}
              className="
              bg-white
              rounded-2xl
              shadow-lg
              p-6
              "
            >

              <div
                className="
                flex
                justify-between
                items-center
                "
              >

                <h2
                  className="
                  text-2xl
                  font-bold
                  "
                >
                  {announcement.title}
                </h2>

                {
                  announcement.pinned &&
                  (
                    <span
                      className="
                      bg-yellow-400
                      px-3
                      py-1
                      rounded-full
                      text-sm
                      "
                    >
                      📌 Pinned
                    </span>
                  )
                }

              </div>

              <p className="mt-3">
                {announcement.body}
              </p>

              <div
                className="
                flex
                gap-3
                mt-5
                "
              >

                {
                  announcement.isRead
                  ? (
                    <span
                      className="
                      bg-green-200
                      px-3
                      py-1
                      rounded-full
                      "
                    >
                      Read
                    </span>
                  )
                  : (
                    <span
                      className="
                      bg-red-200
                      px-3
                      py-1
                      rounded-full
                      "
                    >
                      Unread
                    </span>
                  )
                }

                {
  announcement.requiresAck &&
  !announcement.isAcknowledged &&
  (
    <button

      onClick={async () => {

        try {

          await api.post(
            `/announcements/${announcement.id}/acknowledge`
          )

          fetchAnnouncements()

        } catch (err) {

          alert("Failed")

        }

      }}

      className="
      bg-blue-500
      text-white
      px-4
      py-2
      rounded-lg
      mt-4
      "
    >
      Acknowledge
    </button>
  )
}

              </div>

            </div>

          ))
        }

      </div>

{/* PAGINATION */}

<div
  className="
  flex
  justify-center
  gap-5
  mt-10
  "
>

  <button

    disabled={page === 1}

    onClick={() =>
      setPage(page - 1)
    }

    className="
    bg-black
    text-white
    px-5
    py-2
    rounded-lg
    disabled:opacity-50
    "
  >
    Previous
  </button>

  <span
    className="
    text-xl
    font-bold
    "
  >
    Page {page}
  </span>

  <button

    disabled={page === totalPages}

    onClick={() =>
      setPage(page + 1)
    }

    className="
    bg-black
    text-white
    px-5
    py-2
    rounded-lg
    disabled:opacity-50
    "
  >
    Next
  </button>

</div>
    </div>

  )

}

export default Dashboard