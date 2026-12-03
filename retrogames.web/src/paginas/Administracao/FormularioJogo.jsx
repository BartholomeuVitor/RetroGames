import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  obterErrosDeCampo,
  obterMensagemErro,
} from '../../api/erros.js'
import {
  condicaoJogoApi,
  generoApi,
  jogoApi,
  plataformaApi,
} from '../../api/servicos.js'
import { Carregando, MensagemErro } from '../../componentes/MensagensEstado.jsx'

const FORMULARIO_VAZIO = {
  nome: '',
  descricao: '',
  anoLancamento: '',
  preco: '',
  estoque: '',
  idPlataforma: '',
  idCondicaoJogo: '',
  idsGeneros: [],
}

function FormularioJogo({ jogoId = null }) {
  const navegar = useNavigate()
  const [formulario, setFormulario] = useState(FORMULARIO_VAZIO)
  const [jogoAtivo, setJogoAtivo] = useState(true)
  const [plataformas, setPlataformas] = useState([])
  const [condicoes, setCondicoes] = useState([])
  const [generos, setGeneros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroCarregamento, setErroCarregamento] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [errosCampos, setErrosCampos] = useState({})
  const [mensagemErro, setMensagemErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    let ativo = true

    async function carregarDados() {
      setCarregando(true)
      setErroCarregamento('')

      try {
        const [listaPlataformas, listaCondicoes, listaGeneros, jogo] =
          await Promise.all([
            plataformaApi.listar(),
            condicaoJogoApi.listar(),
            generoApi.listar(),
            jogoId === null
              ? Promise.resolve(null)
              : jogoApi.buscarPorId(jogoId),
          ])

        if (!ativo) {
          return
        }

        setPlataformas(listaPlataformas)
        setCondicoes(listaCondicoes)
        setGeneros(listaGeneros)

        if (jogo) {
          setFormulario({
            nome: jogo.nome,
            descricao: jogo.descricao ?? '',
            anoLancamento: String(jogo.ano),
            preco: String(jogo.preco),
            estoque: String(jogo.estoque),
            idPlataforma: String(jogo.idPlataforma),
            idCondicaoJogo: String(jogo.idCondicaoJogo),
            idsGeneros: jogo.generos.map((genero) => String(genero.id)),
          })
          setJogoAtivo(jogo.ativo)
        } else {
          setFormulario(FORMULARIO_VAZIO)
          setJogoAtivo(true)
        }
      } catch (erro) {
        if (ativo) {
          setErroCarregamento(obterMensagemErro(erro))
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    carregarDados()

    return () => {
      ativo = false
    }
  }, [jogoId, tentativa])

  function tentarCarregarDados() {
    setCarregando(true)
    setTentativa((valor) => valor + 1)
  }

  function atualizarCampo(campo, valor) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }))
    setErrosCampos((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  function alternarGenero(idGenero, selecionado) {
    const idsGeneros = new Set(formulario.idsGeneros)
    const id = String(idGenero)

    if (selecionado) {
      idsGeneros.add(id)
    } else {
      idsGeneros.delete(id)
    }

    atualizarCampo('idsGeneros', Array.from(idsGeneros))
  }

  function mensagensDoCampo(campo) {
    const mensagens = errosCampos[campo]
    return Array.isArray(mensagens) ? mensagens.join(' ') : ''
  }

  async function salvarJogo(evento) {
    evento.preventDefault()
    setSalvando(true)
    setErrosCampos({})
    setMensagemErro('')

    const dadosJogo = {
      nome: formulario.nome.trim(),
      descricao: formulario.descricao.trim() || null,
      anoLancamento: Number(formulario.anoLancamento),
      preco: Number(formulario.preco),
      estoque: Number(formulario.estoque),
      idPlataforma: Number(formulario.idPlataforma),
      idCondicaoJogo: Number(formulario.idCondicaoJogo),
      idsGeneros: formulario.idsGeneros.map((idGenero) => Number(idGenero)),
    }

    try {
      if (jogoId === null) {
        await jogoApi.inserir(dadosJogo)
      } else {
        await jogoApi.alterar(jogoId, {
          ...dadosJogo,
          ativo: jogoAtivo,
        })
      }

      navegar('/admin/jogos')
    } catch (erro) {
      setErrosCampos(obterErrosDeCampo(erro))
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setSalvando(false)
    }
  }

  if (carregando) {
    return <Carregando mensagem="Carregando dados do jogo..." />
  }

  if (erroCarregamento) {
    return (
      <MensagemErro
        aoTentarNovamente={tentarCarregarDados}
        mensagem={erroCarregamento}
      />
    )
  }

  return (
    <section>
      <header className="mb-4">
        <h1>{jogoId === null ? 'Novo Jogo' : 'Editar Jogo'}</h1>
      </header>

      {mensagemErro && (
        <div className="alert alert-danger" role="alert">
          {mensagemErro}
        </div>
      )}

      <form className="card card-body" onSubmit={salvarJogo}>
        <div className="mb-3">
          <label className="form-label" htmlFor="nome-jogo">
            Nome
          </label>
          <input
            aria-invalid={Boolean(mensagensDoCampo('nome'))}
            className={`form-control${mensagensDoCampo('nome') ? ' is-invalid' : ''}`}
            id="nome-jogo"
            maxLength={150}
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
          <label className="form-label" htmlFor="descricao-jogo">
            Descrição
          </label>
          <textarea
            aria-invalid={Boolean(mensagensDoCampo('descricao'))}
            className={`form-control${mensagensDoCampo('descricao') ? ' is-invalid' : ''}`}
            id="descricao-jogo"
            maxLength={1000}
            onChange={(evento) =>
              atualizarCampo('descricao', evento.target.value)
            }
            rows="4"
            value={formulario.descricao}
          />
          {mensagensDoCampo('descricao') && (
            <div className="invalid-feedback d-block">
              {mensagensDoCampo('descricao')}
            </div>
          )}
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-4 mb-3">
            <label className="form-label" htmlFor="ano-lancamento">
              Ano de lançamento
            </label>
            <input
              aria-invalid={Boolean(mensagensDoCampo('anoLancamento'))}
              className={`form-control${mensagensDoCampo('anoLancamento') ? ' is-invalid' : ''}`}
              id="ano-lancamento"
              max="2100"
              min="1970"
              onChange={(evento) =>
                atualizarCampo('anoLancamento', evento.target.value)
              }
              required
              step="1"
              type="number"
              value={formulario.anoLancamento}
            />
            {mensagensDoCampo('anoLancamento') && (
              <div className="invalid-feedback d-block">
                {mensagensDoCampo('anoLancamento')}
              </div>
            )}
          </div>

          <div className="col-12 col-md-4 mb-3">
            <label className="form-label" htmlFor="preco-jogo">
              Preço
            </label>
            <input
              aria-invalid={Boolean(mensagensDoCampo('preco'))}
              className={`form-control${mensagensDoCampo('preco') ? ' is-invalid' : ''}`}
              id="preco-jogo"
              min="0.01"
              onChange={(evento) =>
                atualizarCampo('preco', evento.target.value)
              }
              required
              step="0.01"
              type="number"
              value={formulario.preco}
            />
            {mensagensDoCampo('preco') && (
              <div className="invalid-feedback d-block">
                {mensagensDoCampo('preco')}
              </div>
            )}
          </div>

          <div className="col-12 col-md-4 mb-3">
            <label className="form-label" htmlFor="estoque-jogo">
              Estoque
            </label>
            <input
              aria-invalid={Boolean(mensagensDoCampo('estoque'))}
              className={`form-control${mensagensDoCampo('estoque') ? ' is-invalid' : ''}`}
              id="estoque-jogo"
              min="0"
              onChange={(evento) =>
                atualizarCampo('estoque', evento.target.value)
              }
              required
              step="1"
              type="number"
              value={formulario.estoque}
            />
            {mensagensDoCampo('estoque') && (
              <div className="invalid-feedback d-block">
                {mensagensDoCampo('estoque')}
              </div>
            )}
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="plataforma-jogo">
            Plataforma
          </label>
          <select
            aria-invalid={Boolean(mensagensDoCampo('idPlataforma'))}
            className={`form-select${mensagensDoCampo('idPlataforma') ? ' is-invalid' : ''}`}
            id="plataforma-jogo"
            onChange={(evento) =>
              atualizarCampo('idPlataforma', evento.target.value)
            }
            required
            value={formulario.idPlataforma}
          >
            <option value="">Selecione uma plataforma</option>
            {plataformas.map((plataforma) => (
              <option key={plataforma.id} value={plataforma.id}>
                {plataforma.nome}
              </option>
            ))}
          </select>
          {mensagensDoCampo('idPlataforma') && (
            <div className="invalid-feedback d-block">
              {mensagensDoCampo('idPlataforma')}
            </div>
          )}
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="condicao-jogo">
            Condição do jogo
          </label>
          <select
            aria-invalid={Boolean(mensagensDoCampo('idCondicaoJogo'))}
            className={`form-select${mensagensDoCampo('idCondicaoJogo') ? ' is-invalid' : ''}`}
            id="condicao-jogo"
            onChange={(evento) =>
              atualizarCampo('idCondicaoJogo', evento.target.value)
            }
            required
            value={formulario.idCondicaoJogo}
          >
            <option value="">Selecione uma condição</option>
            {condicoes.map((condicao) => (
              <option key={condicao.id} value={condicao.id}>
                {condicao.descricao}
              </option>
            ))}
          </select>
          {mensagensDoCampo('idCondicaoJogo') && (
            <div className="invalid-feedback d-block">
              {mensagensDoCampo('idCondicaoJogo')}
            </div>
          )}
        </div>

        <fieldset className="mb-4">
          <legend className="form-label">Gêneros</legend>
          {generos.map((genero) => {
            const id = String(genero.id)

            return (
              <div className="form-check" key={genero.id}>
                <input
                  checked={formulario.idsGeneros.includes(id)}
                  className={`form-check-input${mensagensDoCampo('idsGeneros') ? ' is-invalid' : ''}`}
                  id={`genero-${genero.id}`}
                  onChange={(evento) =>
                    alternarGenero(genero.id, evento.target.checked)
                  }
                  type="checkbox"
                />
                <label
                  className="form-check-label"
                  htmlFor={`genero-${genero.id}`}
                >
                  {genero.nome}
                </label>
              </div>
            )
          })}
          {mensagensDoCampo('idsGeneros') && (
            <div className="invalid-feedback d-block">
              {mensagensDoCampo('idsGeneros')}
            </div>
          )}
        </fieldset>

        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={salvando} type="submit">
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
          <Link
            className="btn btn-outline-secondary"
            onClick={(evento) => {
              if (salvando) {
                evento.preventDefault()
              }
            }}
            to="/admin/jogos"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  )
}

export default FormularioJogo
