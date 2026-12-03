import { useEffect, useState } from 'react'
import { obterMensagemErro } from './api/erros.js'
import { plataformaApi } from './api/servicos.js'

function App() {
  const [plataformas, setPlataformas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [mensagemErro, setMensagemErro] = useState('')

  useEffect(() => {
    let ativo = true

    async function carregarPlataformas() {
      try {
        const dados = await plataformaApi.listar()
        if (ativo) {
          setPlataformas(dados)
        }
      } catch (erro) {
        if (ativo) {
          setMensagemErro(obterMensagemErro(erro))
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    carregarPlataformas()

    return () => {
      ativo = false
    }
  }, [])

  return (
    <main className="container py-5">
      <h1 className="display-4">RetroGames</h1>
      <section className="mt-4">
        <h2 className="h4">Teste de conexão com a API</h2>
        {carregando && <p>Carregando plataformas...</p>}
        {mensagemErro && <p className="alert alert-danger">{mensagemErro}</p>}
        {!carregando && !mensagemErro && (
          <ul>
            {plataformas.map((plataforma) => (
              <li key={plataforma.id}>{plataforma.nome}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
