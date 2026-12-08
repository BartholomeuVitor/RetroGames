import { Route, Routes } from 'react-router-dom'
import Layout from './componentes/Layout.jsx'
import RotaProtegida from './componentes/RotaProtegida.jsx'
import Catalogo from './paginas/Catalogo.jsx'
import DetalheJogo from './paginas/DetalheJogo.jsx'
import Login from './paginas/Login/Login.jsx'
import NaoEncontrada from './paginas/NaoEncontrada.jsx'
import AdministracaoJogos from './paginas/Administracao/AdministracaoJogos.jsx'
import AdministracaoPlataformas from './paginas/Administracao/AdministracaoPlataformas.jsx'
import EditarJogo from './paginas/Administracao/EditarJogo.jsx'
import NovoJogo from './paginas/Administracao/NovoJogo.jsx'
import Cadastro from './paginas/Cadastro/Cadastro.jsx'
import Carrinho from './paginas/Carrinho.jsx'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Catalogo />} />
        <Route path="login" element={<Login />} />
        <Route path="cadastro" element={<Cadastro />} />
        <Route path="jogos/:id" element={<DetalheJogo />} />
        <Route element={<RotaProtegida />}>
          <Route path="carrinho" element={<Carrinho />} />
        </Route>
        <Route element={<RotaProtegida somenteAdministrador />}>
          <Route
            path="admin/jogos"
            element={<AdministracaoJogos />}
          />
          <Route path="admin/jogos/novo" element={<NovoJogo />} />
          <Route
            path="admin/jogos/:id/editar"
            element={<EditarJogo />}
          />
          <Route
            path="admin/plataformas"
            element={<AdministracaoPlataformas />}
          />
        </Route>
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}

export default App
