import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'

function Layout() {
  return (
    <div className="d-flex min-vh-100 flex-column">
      <Navbar />
      <main className="container flex-grow-1 py-4">
        <Outlet />
      </main>
      <footer className="mt-auto bg-dark py-3 text-center text-light">
        <div className="container">
          <small>RetroGames — jogos clássicos para relembrar.</small>
        </div>
      </footer>
    </div>
  )
}

export default Layout
