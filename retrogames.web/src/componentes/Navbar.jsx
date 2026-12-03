import { Link, NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="navbar navbar-expand-sm navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          RetroGames
        </Link>
        <div className="navbar-nav">
          <NavLink
            className={({ isActive }) =>
              `nav-link${isActive ? ' active' : ''}`
            }
            end
            to="/"
          >
            Catálogo
          </NavLink>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
