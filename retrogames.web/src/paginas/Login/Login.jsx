import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { obterMensagemErro } from '../../api/erros.js'
import { useAutenticacao } from '../../hooks/useAutenticacao.js'

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mensagemErro, setMensagemErro] = useState('')
  const [parametros] = useSearchParams()
  const navegar = useNavigate()
  const { entrar } = useAutenticacao()

  async function enviarFormulario(evento) {
    evento.preventDefault()
    setEnviando(true)
    setMensagemErro('')

    try {
      await entrar(email, senha)
      navegar(parametros.get('voltarPara') || '/', { replace: true })
    } catch (erro) {
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="mx-auto my-5" style={{ maxWidth: '28rem' }}>
      <h1 className="mb-4 text-center">Entrar</h1>
      <form onSubmit={enviarFormulario}>
        {mensagemErro && (
          <div className="alert alert-danger" role="alert">
            {mensagemErro}
          </div>
        )}

        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            E-mail
          </label>
          <input
            autoComplete="username"
            className="form-control"
            id="email"
            onChange={(evento) => setEmail(evento.target.value)}
            required
            type="email"
            value={email}
          />
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="senha">
            Senha
          </label>
          <input
            autoComplete="current-password"
            className="form-control"
            id="senha"
            onChange={(evento) => setSenha(evento.target.value)}
            required
            type="password"
            value={senha}
          />
        </div>

        <button
          className="btn btn-primary w-100"
          disabled={enviando}
          type="submit"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <p className="mt-3 text-center">
        Ainda não possui uma conta? <Link to="/cadastro">Cadastre-se</Link>
      </p>
    </section>
  )
}

export default Login
