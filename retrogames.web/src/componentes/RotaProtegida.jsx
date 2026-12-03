import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAutenticacao } from '../hooks/useAutenticacao.js'
import { Carregando } from './MensagensEstado.jsx'

function RotaProtegida({ somenteAdministrador = false }) {
  const { carregando, estaAutenticado, ehAdministrador } = useAutenticacao()
  const localizacao = useLocation()

  if (carregando) {
    return <Carregando mensagem="Verificando sessão..." />
  }

  if (!estaAutenticado) {
    const voltarPara = `${localizacao.pathname}${localizacao.search}${localizacao.hash}`
    const parametros = new URLSearchParams({ voltarPara })

    return <Navigate replace to={`/login?${parametros.toString()}`} />
  }

  if (somenteAdministrador && !ehAdministrador) {
    return <Navigate replace to="/" />
  }

  return <Outlet />
}

export default RotaProtegida
