import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  obterErrosDeCampo,
  obterMensagemErro,
} from '../../api/erros.js'
import { useAutenticacao } from '../../hooks/useAutenticacao.js'

const FORMULARIO_VAZIO = {
  nome: '',
  email: '',
  senha: '',
  confirmarSenha: '',
}

function validarFormulario(formulario) {
  const erros = {}

  if (!formulario.nome.trim()) {
    erros.nome = ['Informe seu nome completo.']
  } else if (formulario.nome.length > 120) {
    erros.nome = ['O nome deve ter no máximo 120 caracteres.']
  }

  if (!formulario.email.trim()) {
    erros.email = ['Informe seu e-mail.']
  } else if (formulario.email.length > 254) {
    erros.email = ['O e-mail deve ter no máximo 254 caracteres.']
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email.trim())) {
    erros.email = ['Informe um e-mail válido.']
  }

  if (!formulario.senha) {
    erros.senha = ['Informe sua senha.']
  }

  if (!formulario.confirmarSenha) {
    erros.confirmarSenha = ['Confirme sua senha.']
  } else if (formulario.confirmarSenha !== formulario.senha) {
    erros.confirmarSenha = ['As senhas não correspondem.']
  }

  return erros
}

function Cadastro() {
  const [formulario, setFormulario] = useState(FORMULARIO_VAZIO)
  const [errosCampos, setErrosCampos] = useState({})
  const [mensagemErro, setMensagemErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navegar = useNavigate()
  const { cadastrar } = useAutenticacao()

  function atualizarCampo(campo, valor) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }))
    setErrosCampos((atuais) => {
      const novosErros = { ...atuais }
      delete novosErros[campo]
      if (campo === 'senha') {
        delete novosErros.confirmarSenha
      }
      return novosErros
    })
    setMensagemErro('')
  }

  function mensagensDoCampo(campo) {
    const mensagens = errosCampos[campo]
    return Array.isArray(mensagens) ? mensagens.join(' ') : ''
  }

  async function enviarFormulario(evento) {
    evento.preventDefault()
    setMensagemErro('')

    const erros = validarFormulario(formulario)
    setErrosCampos(erros)
    if (Object.keys(erros).length > 0) {
      return
    }

    setEnviando(true)
    try {
      await cadastrar({
        nome: formulario.nome.trim(),
        email: formulario.email.trim(),
        senha: formulario.senha,
      })
      navegar('/', { replace: true })
    } catch (erro) {
      setErrosCampos(obterErrosDeCampo(erro))
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="mx-auto my-5" style={{ maxWidth: '28rem' }}>
      <h1 className="mb-4 text-center">Criar conta</h1>
      <form noValidate onSubmit={enviarFormulario}>
        {mensagemErro && (
          <div className="alert alert-danger" role="alert">
            {mensagemErro}
          </div>
        )}

        <div className="mb-3">
          <label className="form-label" htmlFor="nome">
            Nome completo
          </label>
          <input
            aria-invalid={Boolean(mensagensDoCampo('nome'))}
            autoComplete="name"
            className={`form-control${mensagensDoCampo('nome') ? ' is-invalid' : ''}`}
            id="nome"
            maxLength={120}
            onChange={(evento) => atualizarCampo('nome', evento.target.value)}
            required
            value={formulario.nome}
          />
          {mensagensDoCampo('nome') && (
            <div className="invalid-feedback d-block">
              {mensagensDoCampo('nome')}
            </div>
          )}
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            E-mail
          </label>
          <input
            aria-invalid={Boolean(mensagensDoCampo('email'))}
            autoComplete="email"
            className={`form-control${mensagensDoCampo('email') ? ' is-invalid' : ''}`}
            id="email"
            maxLength={254}
            onChange={(evento) => atualizarCampo('email', evento.target.value)}
            required
            type="email"
            value={formulario.email}
          />
          {mensagensDoCampo('email') && (
            <div className="invalid-feedback d-block">
              {mensagensDoCampo('email')}
            </div>
          )}
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="senha">
            Senha
          </label>
          <input
            aria-invalid={Boolean(mensagensDoCampo('senha'))}
            autoComplete="new-password"
            className={`form-control${mensagensDoCampo('senha') ? ' is-invalid' : ''}`}
            id="senha"
            onChange={(evento) => atualizarCampo('senha', evento.target.value)}
            required
            type="password"
            value={formulario.senha}
          />
          {mensagensDoCampo('senha') && (
            <div className="invalid-feedback d-block">
              {mensagensDoCampo('senha')}
            </div>
          )}
        </div>

        <div className="mb-4">
          <label className="form-label" htmlFor="confirmar-senha">
            Confirmar senha
          </label>
          <input
            aria-invalid={Boolean(mensagensDoCampo('confirmarSenha'))}
            autoComplete="new-password"
            className={`form-control${mensagensDoCampo('confirmarSenha') ? ' is-invalid' : ''}`}
            id="confirmar-senha"
            onChange={(evento) =>
              atualizarCampo('confirmarSenha', evento.target.value)
            }
            required
            type="password"
            value={formulario.confirmarSenha}
          />
          {mensagensDoCampo('confirmarSenha') && (
            <div className="invalid-feedback d-block">
              {mensagensDoCampo('confirmarSenha')}
            </div>
          )}
        </div>

        <button
          className="btn btn-primary w-100"
          disabled={enviando}
          type="submit"
        >
          {enviando ? 'Criando conta...' : 'Criar conta'}
        </button>
      </form>

      <p className="mt-3 text-center">
        Já possui uma conta? <Link to="/login">Voltar para o login</Link>
      </p>
    </section>
  )
}

export default Cadastro
