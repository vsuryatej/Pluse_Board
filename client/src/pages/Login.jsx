import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"

import api from "../services/api"

function Login() {

  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = async (e) => {

    e.preventDefault()

    try {

      const response = await api.post(
        "/auth/login",
        {
          email,
          password
        }
      )

      localStorage.setItem(
        "token",
        response.data.token
      )

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      )

      navigate("/dashboard")

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Login failed"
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
      bg-cover
      bg-center
      "
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=2070')"
      }}
    >

      <form
        onSubmit={handleLogin}
        className="
        backdrop-blur-lg
        bg-white/10
        border
        border-white/20
        shadow-2xl
        rounded-2xl
        p-10
        w-[350px]
        text-white
        "
      >

        <h1
          className="
          text-3xl
          font-bold
          text-center
          mb-8
          "
        >
          PulseBoard
        </h1>

        <div className="mb-5">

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
            rounded-lg
            bg-white/20
            outline-none
            placeholder-white
            "
          />

        </div>

        <div className="mb-5">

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
            rounded-lg
            bg-white/20
            outline-none
            placeholder-white
            "
          />

        </div>

        <button
          type="submit"
          className="
          w-full
          bg-white
          text-black
          py-3
          rounded-lg
          font-semibold
          hover:scale-105
          transition
          "
        >
          Login
        </button>

        <p
          className="
          text-center
          mt-5
          "
        >
          Don’t have account?

          <Link
            to="/register"
            className="ml-2 underline"
          >
            Register
          </Link>

        </p>

      </form>

    </div>

  )

}

export default Login