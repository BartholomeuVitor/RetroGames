import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './componentes/Layout.jsx'
import Catalogo from './paginas/Catalogo.jsx'
import NaoEncontrada from './paginas/NaoEncontrada.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Catalogo />} />
          <Route
            path="jogos/:id"
            element={
              <p className="alert alert-info" role="status">
                O detalhe do jogo será implementado na próxima etapa.
              </p>
            }
          />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
