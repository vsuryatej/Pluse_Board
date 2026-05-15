import { useState } from "react"
import { useNavigate, Link }
  from "react-router-dom"

import api from "../services/api"

function Register() {

  const navigate = useNavigate()

  const [email, setEmail] =
    useState("")

  const [password, setPassword] =
    useState("")

  const handleRegister = async (e) => {

    e.preventDefault()

    try {

      await api.post(
        "/auth/register",
        {
          email,
          password
        }
      )

      alert("Registration successful")

      navigate("/")

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Registration failed"
      )

    }

  }

  return (

    <div
      className="
      min-h-screen
      flex
      items-center
      justify-center
      bg-gray-900
      "
    >

      <form
        onSubmit={handleRegister}
        className="
        bg-white
        p-10
        rounded-2xl
        shadow-2xl
        w-[350px]
        "
      >

        <h1
          className="
          text-3xl
          font-bold
          mb-8
          text-center
          "
        >
          Register
        </h1>

        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="
          w-full
          p-3
          border
          rounded-lg
          mb-5
          "
        />

        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="
          w-full
          p-3
          border
          rounded-lg
          mb-5
          "
        />

        <button
          type="submit"
          className="
          w-full
          bg-black
          text-white
          py-3
          rounded-lg
          "
        >
          Register
        </button>

        <p
          className="
          text-center
          mt-5
          "
        >
          Already have account?

          <Link
            to="/"
            className="ml-2 underline"
          >
            Login
          </Link>

        </p>

      </form>

    </div>

  )

}

export default Register