import { useEffect, useState } from 'react'
import {
  obterErrosDeCampo,
  obterMensagemErro,
} from '../../api/erros.js'
import { plataformaApi } from '../../api/servicos.js'
import {
  Carregando,
  EstadoVazio,
  MensagemErro,
} from '../../componentes/MensagensEstado.jsx'

const FORMULARIO_VAZIO = {
  nome: '',
  fabricante: '',
  anoLancamento: '',
}

function AdministracaoPlataformas() {
  const [plataformas, setPlataformas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroCarregamento, setErroCarregamento] = useState('')
  const [tentativaCarregamento, setTentativaCarregamento] = useState(0)
  const [formularioAberto, setFormularioAberto] = useState(false)
  const [idEmEdicao, setIdEmEdicao] = useState(null)
  const [formulario, setFormulario] = useState(FORMULARIO_VAZIO)
  const [errosCampos, setErrosCampos] = useState({})
  const [mensagemErro, setMensagemErro] = useState('')
  const [carregandoEdicao, setCarregandoEdicao] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [idExcluindo, setIdExcluindo] = useState(null)

  useEffect(() => {
    let ativo = true

    plataformaApi
      .listar()
      .then((lista) => {
        if (ativo) {
          setPlataformas(lista)
          setErroCarregamento('')
        }
      })
      .catch((erro) => {
        if (ativo) {
          setErroCarregamento(obterMensagemErro(erro))
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false)
        }
      })

    return () => {
      ativo = false
    }
  }, [tentativaCarregamento])

  function carregarPlataformas() {
    setCarregando(true)
    setErroCarregamento('')
    setTentativaCarregamento((tentativa) => tentativa + 1)
  }

  function iniciarInclusao() {
    setIdEmEdicao(null)
    setFormulario(FORMULARIO_VAZIO)
    setErrosCampos({})
    setMensagemErro('')
    setFormularioAberto(true)
  }

  async function iniciarEdicao(id) {
    setCarregandoEdicao(true)
    setErrosCampos({})
    setMensagemErro('')

    try {
      const plataforma = await plataformaApi.buscarPorId(id)
      setIdEmEdicao(plataforma.id)
      setFormulario({
        nome: plataforma.nome,
        fabricante: plataforma.fabricante,
        anoLancamento: String(plataforma.anoLancamento),
      })
      setFormularioAberto(true)
    } catch (erro) {
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setCarregandoEdicao(false)
    }
  }

  function cancelarFormulario() {
    setFormularioAberto(false)
    setIdEmEdicao(null)
    setFormulario(FORMULARIO_VAZIO)
    setErrosCampos({})
    setMensagemErro('')
  }

  function atualizarCampo(campo, valor) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }))
    setErrosCampos((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  async function salvarPlataforma(evento) {
    evento.preventDefault()
    setSalvando(true)
    setErrosCampos({})
    setMensagemErro('')

    const dadosPlataforma = {
      nome: formulario.nome.trim(),
      fabricante: formulario.fabricante.trim(),
      anoLancamento: Number(formulario.anoLancamento),
    }

    try {
      if (idEmEdicao === null) {
        await plataformaApi.inserir(dadosPlataforma)
      } else {
        await plataformaApi.alterar(idEmEdicao, dadosPlataforma)
      }

      cancelarFormulario()
      carregarPlataformas()
    } catch (erro) {
      setErrosCampos(obterErrosDeCampo(erro))
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setSalvando(false)
    }
  }

  async function excluirPlataforma(plataforma) {
    const confirmou = window.confirm(
      `Deseja excluir a plataforma "${plataforma.nome}"?`,
    )

    if (!confirmou) {
      return
    }

    setIdExcluindo(plataforma.id)
    setMensagemErro('')

    try {
      await plataformaApi.excluir(plataforma.id)
      carregarPlataformas()
    } catch (erro) {
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setIdExcluindo(null)
    }
  }

  function mensagensDoCampo(campo) {
    const mensagens = errosCampos[campo]
    return Array.isArray(mensagens) ? mensagens.join(' ') : ''
  }

  return (
    <section>
      <header className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h1 className="mb-0">Administração de Plataformas</h1>
        {!formularioAberto && (
          <button
            className="btn btn-primary"
            disabled={carregandoEdicao}
            onClick={iniciarInclusao}
            type="button"
          >
            Nova plataforma
          </button>
        )}
      </header>

      {mensagemErro && (
        <div className="alert alert-danger" role="alert">
          {mensagemErro}
        </div>
      )}

      {formularioAberto && (
        <form className="card card-body mb-4" onSubmit={salvarPlataforma}>
          <h2 className="h4 mb-3">
            {idEmEdicao === null ? 'Nova plataforma' : 'Editar plataforma'}
          </h2>

          <div className="mb-3">
            <label className="form-label" htmlFor="nome-plataforma">
              Nome
            </label>
            <input
              aria-invalid={Boolean(mensagensDoCampo('nome'))}
              className={`form-control${mensagensDoCampo('nome') ? ' is-invalid' : ''}`}
              id="nome-plataforma"
              maxLength={80}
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
            <label className="form-label" htmlFor="fabricante-plataforma">
              Fabricante
            </label>
            <input
              aria-invalid={Boolean(mensagensDoCampo('fabricante'))}
              className={`form-control${mensagensDoCampo('fabricante') ? ' is-invalid' : ''}`}
              id="fabricante-plataforma"
              maxLength={80}
              onChange={(evento) =>
                atualizarCampo('fabricante', evento.target.value)
              }
              required
              value={formulario.fabricante}
            />
            {mensagensDoCampo('fabricante') && (
              <div className="invalid-feedback d-block">
                {mensagensDoCampo('fabricante')}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="ano-plataforma">
              Ano de lançamento
            </label>
            <input
              aria-invalid={Boolean(mensagensDoCampo('anoLancamento'))}
              className={`form-control${mensagensDoCampo('anoLancamento') ? ' is-invalid' : ''}`}
              id="ano-plataforma"
              max="2100"
              min="1970"
              onChange={(evento) =>
                atualizarCampo('anoLancamento', evento.target.value)
              }
              required
              type="number"
              value={formulario.anoLancamento}
            />
            {mensagensDoCampo('anoLancamento') && (
              <div className="invalid-feedback d-block">
                {mensagensDoCampo('anoLancamento')}
              </div>
            )}
          </div>

          <div className="d-flex gap-2">
            <button
              className="btn btn-primary"
              disabled={salvando || carregandoEdicao}
              type="submit"
            >
              {salvando ? 'Salvando...' : 'Salvar'}
            </button>
            <button
              className="btn btn-outline-secondary"
              disabled={salvando}
              onClick={cancelarFormulario}
              type="button"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {carregando && <Carregando mensagem="Carregando plataformas..." />}
      {erroCarregamento && (
        <MensagemErro
          aoTentarNovamente={carregarPlataformas}
          mensagem={erroCarregamento}
        />
      )}
      {!carregando && !erroCarregamento && plataformas.length === 0 && (
        <EstadoVazio mensagem="Nenhuma plataforma cadastrada." />
      )}
      {!carregando && !erroCarregamento && plataformas.length > 0 && (
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle">
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Fabricante</th>
                <th scope="col">Ano de lançamento</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {plataformas.map((plataforma) => (
                <tr key={plataforma.id}>
                  <td>{plataforma.nome}</td>
                  <td>{plataforma.fabricante}</td>
                  <td>{plataforma.anoLancamento}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        disabled={carregandoEdicao || idExcluindo !== null}
                        onClick={() => iniciarEdicao(plataforma.id)}
                        type="button"
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        disabled={idExcluindo !== null || carregandoEdicao}
                        onClick={() => excluirPlataforma(plataforma)}
                        type="button"
                      >
                        {idExcluindo === plataforma.id
                          ? 'Excluindo...'
                          : 'Excluir'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default AdministracaoPlataformas
