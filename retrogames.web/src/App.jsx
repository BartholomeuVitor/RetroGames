import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './componentes/Layout.jsx'
import Catalogo from './paginas/Catalogo.jsx'
import DetalheJogo from './paginas/DetalheJogo.jsx'
import NaoEncontrada from './paginas/NaoEncontrada.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Catalogo />} />
          <Route path="jogos/:id" element={<DetalheJogo />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
