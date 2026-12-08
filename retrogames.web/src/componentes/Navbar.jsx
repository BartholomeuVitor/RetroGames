import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCarrinho } from '../hooks/useCarrinho.js'
import { useAutenticacao } from '../hooks/useAutenticacao.js'

function Navbar() {
  const { usuario, carregando, estaAutenticado, ehAdministrador, sair } =
    useAutenticacao()
  const { quantidadeTotal } = useCarrinho()
  const ehCliente = estaAutenticado && usuario?.perfil === 'Cliente'
  const [saindo, setSaindo] = useState(false)
  const [mensagemErro, setMensagemErro] = useState('')
  const navegar = useNavigate()

  async function encerrarSessao() {
    if (saindo) {
      return
    }

    setMensagemErro('')
    setSaindo(true)
    try {
      await sair()
      navegar('/')
    } catch (erro) {
      console.error('Não foi possível encerrar a sessão:', erro)
      setMensagemErro(
        'Não foi possível encerrar sua sessão. Tente novamente.',
      )
    } finally {
      setSaindo(false)
    }
  }

  return (
    <>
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
          {!carregando && (
            <div className="navbar-nav ms-auto align-items-sm-center">
              {!estaAutenticado ? (
                <NavLink
                  className={({ isActive }) =>
                    `nav-link${isActive ? ' active' : ''}`
                  }
                  to="/login"
                >
                  Entrar
                </NavLink>
              ) : (
                <>
                  <span className="navbar-text me-sm-3">
                    Olá, {usuario.nome}
                  </span>
                  {ehCliente && (
                    <>
                      <NavLink
                        className={({ isActive }) =>
                          `nav-link${isActive ? ' active' : ''}`
                        }
                        to="/carrinho"
                      >
                        Carrinho
                        {quantidadeTotal > 0 && ` (${quantidadeTotal})`}
                      </NavLink>
                      <NavLink
                        className={({ isActive }) =>
                          `nav-link${isActive ? ' active' : ''}`
                        }
                        to="/meus-pedidos"
                      >
                        Meus pedidos
                      </NavLink>
                    </>
                  )}
                  {ehAdministrador && (
                    <div className="nav-item dropdown">
                      <button
                        aria-expanded="false"
                        className="nav-link dropdown-toggle"
                        data-bs-toggle="dropdown"
                        type="button"
                      >
                        Administração
                      </button>
                      <ul className="dropdown-menu dropdown-menu-end">
                        <li>
                          <Link className="dropdown-item" to="/admin/jogos">
                            Jogos
                          </Link>
                        </li>
                        <li>
                          <Link
                            className="dropdown-item"
                            to="/admin/plataformas"
                          >
                            Plataformas
                          </Link>
                        </li>
                      </ul>
                    </div>
                  )}
                  <button
                    className="nav-link"
                    disabled={saindo}
                    onClick={encerrarSessao}
                    type="button"
                  >
                    {saindo ? 'Saindo...' : 'Sair'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </nav>
      {mensagemErro && (
        <div className="container mt-2">
          <div className="alert alert-danger" role="alert">
            {mensagemErro}
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
