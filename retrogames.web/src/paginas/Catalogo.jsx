import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { obterMensagemErro } from '../api/erros.js'
import { generoApi, jogoApi, plataformaApi } from '../api/servicos.js'
import {
  Carregando,
  EstadoVazio,
  MensagemErro,
} from '../componentes/MensagensEstado.jsx'
import { formatarPreco } from '../lib/formato.js'

const TAMANHO_PAGINA = 12

function obterIdFiltro(valor) {
  const id = Number(valor)
  return Number.isInteger(id) && id > 0 ? id : undefined
}

function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams()
  const busca = searchParams.get('busca') ?? ''
  const idPlataforma = searchParams.get('idPlataforma') ?? ''
  const idGenero = searchParams.get('idGenero') ?? ''
  const paginaInformada = Number(searchParams.get('pagina'))
  const pagina = Number.isInteger(paginaInformada) && paginaInformada > 0
    ? paginaInformada
    : 1

  const [plataformas, setPlataformas] = useState([])
  const [generos, setGeneros] = useState([])
  const [carregandoFiltros, setCarregandoFiltros] = useState(true)
  const [erroFiltros, setErroFiltros] = useState('')
  const [tentativaFiltros, setTentativaFiltros] = useState(0)
  const [resultado, setResultado] = useState(null)
  const [carregandoJogos, setCarregandoJogos] = useState(true)
  const [erroJogos, setErroJogos] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true

    async function carregarFiltros() {
      try {
        const [listaPlataformas, listaGeneros] = await Promise.all([
          plataformaApi.listar(),
          generoApi.listar(),
        ])

        if (ativo) {
          setPlataformas(listaPlataformas)
          setGeneros(listaGeneros)
          setErroFiltros('')
        }
      } catch (erro) {
        if (ativo) {
          setErroFiltros(obterMensagemErro(erro))
        }
      } finally {
        if (ativo) {
          setCarregandoFiltros(false)
        }
      }
    }

    carregarFiltros()

    return () => {
      ativo = false
    }
  }, [tentativaFiltros])

  const idPlataformaFiltro = obterIdFiltro(idPlataforma)
  const idGeneroFiltro = obterIdFiltro(idGenero)

  useEffect(() => {
    let ativo = true

    async function carregarJogos() {
      setCarregandoJogos(true)
      setErroJogos('')

      try {
        const dados = await jogoApi.listar({
          busca: busca || undefined,
          idPlataforma: idPlataformaFiltro,
          idGenero: idGeneroFiltro,
          pagina,
          tamanhoPagina: TAMANHO_PAGINA,
        })

        if (ativo) {
          setResultado(dados)
        }
      } catch (erro) {
        if (ativo) {
          setErroJogos(obterMensagemErro(erro))
        }
      } finally {
        if (ativo) {
          setCarregandoJogos(false)
        }
      }
    }

    carregarJogos()

    return () => {
      ativo = false
    }
  }, [
    busca,
    idGeneroFiltro,
    idPlataformaFiltro,
    pagina,
    tentativa,
  ])

  function atualizarFiltros(valores) {
    const novosParametros = new URLSearchParams(searchParams)

    Object.entries(valores).forEach(([chave, valor]) => {
      if (valor) {
        novosParametros.set(chave, valor)
      } else {
        novosParametros.delete(chave)
      }
    })

    novosParametros.set('pagina', '1')
    setSearchParams(novosParametros)
  }

  function irParaPagina(novaPagina) {
    const novosParametros = new URLSearchParams(searchParams)
    novosParametros.set('pagina', String(novaPagina))
    setSearchParams(novosParametros)
  }

  function tentarCarregarFiltros() {
    setCarregandoFiltros(true)
    setErroFiltros('')
    setTentativaFiltros((valor) => valor + 1)
  }

  const jogos = resultado?.itens ?? []
  const totalItens = resultado?.totalItens ?? 0
  const totalPaginas = resultado?.totalPaginas ?? 0

  return (
    <section>
      <header className="mb-4">
        <h1 className="display-5 fw-bold">Catálogo de jogos</h1>
        <p className="lead text-secondary">
          Encontre clássicos por nome, plataforma ou gênero.
        </p>
      </header>

      {erroFiltros && (
        <MensagemErro
          aoTentarNovamente={tentarCarregarFiltros}
          mensagem={`Não foi possível carregar os filtros. ${erroFiltros}`}
        />
      )}

      <form
        className="row g-3 align-items-end mb-4"
        onSubmit={(evento) => {
          evento.preventDefault()
          const dadosFormulario = new FormData(evento.currentTarget)
          const buscaDigitada = String(dadosFormulario.get('busca') ?? '').trim()
          atualizarFiltros({ busca: buscaDigitada })
        }}
      >
        <div className="col-12 col-md-6">
          <label className="form-label" htmlFor="busca-jogo">
            Buscar por nome
          </label>
          <input
            className="form-control"
            defaultValue={busca}
            id="busca-jogo"
            key={busca}
            name="busca"
            placeholder="Digite o nome do jogo"
            type="search"
          />
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label" htmlFor="filtro-plataforma">
            Plataforma
          </label>
          <select
            className="form-select"
            disabled={carregandoFiltros}
            id="filtro-plataforma"
            onChange={(evento) =>
              atualizarFiltros({ idPlataforma: evento.target.value })
            }
            value={idPlataformaFiltro ? String(idPlataformaFiltro) : ''}
          >
            <option value="">Todas as plataformas</option>
            {plataformas.map((plataforma) => (
              <option key={plataforma.id} value={plataforma.id}>
                {plataforma.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label" htmlFor="filtro-genero">
            Gênero
          </label>
          <select
            className="form-select"
            disabled={carregandoFiltros}
            id="filtro-genero"
            onChange={(evento) =>
              atualizarFiltros({ idGenero: evento.target.value })
            }
            value={idGeneroFiltro ? String(idGeneroFiltro) : ''}
          >
            <option value="">Todos os gêneros</option>
            {generos.map((genero) => (
              <option key={genero.id} value={genero.id}>
                {genero.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12">
          <button className="btn btn-primary" type="submit">
            Buscar
          </button>
        </div>
      </form>

      {carregandoJogos && <Carregando mensagem="Carregando jogos..." />}
      {erroJogos && (
        <MensagemErro
          aoTentarNovamente={() => setTentativa((valor) => valor + 1)}
          mensagem={erroJogos}
        />
      )}

      {!carregandoJogos && !erroJogos && (
        <>
          <p className="mb-3 text-secondary">
            {totalItens}{' '}
            {totalItens === 1 ? 'jogo encontrado' : 'jogos encontrados'}
          </p>

          {jogos.length === 0 ? (
            <EstadoVazio mensagem="Nenhum jogo encontrado com esses critérios." />
          ) : (
            <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
              {jogos.map((jogo) => (
                <div className="col" key={jogo.id}>
                  <article className="card h-100 shadow-sm">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between gap-2">
                        <h2 className="card-title h5">{jogo.nome}</h2>
                        <span className="badge text-bg-secondary align-self-start">
                          {jogo.ano}
                        </span>
                      </div>
                      <p className="mb-2">
                        <strong>Plataforma:</strong> {jogo.nomePlataforma}
                      </p>
                      <p className="mb-2">
                        <strong>Condição:</strong> {jogo.descricaoCondicao}
                      </p>
                      <p className="mb-2">
                        <strong>Gêneros:</strong>{' '}
                        {jogo.nomesGeneros?.join(', ') || 'Não informado'}
                      </p>
                      <p className="mb-2">
                        <strong>Estoque:</strong> {jogo.estoque}
                      </p>
                      <p className="fs-5 fw-semibold mt-auto text-primary">
                        {formatarPreco(jogo.preco)}
                      </p>
                      <Link
                        className="btn btn-outline-primary align-self-start"
                        to={`/jogos/${jogo.id}`}
                      >
                        Ver detalhes
                      </Link>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}

          {totalPaginas > 1 && (
            <nav aria-label="Paginação do catálogo" className="mt-4">
              <ul className="pagination justify-content-center">
                <li className={`page-item${pagina <= 1 ? ' disabled' : ''}`}>
                  <button
                    className="page-link"
                    disabled={pagina <= 1}
                    onClick={() => irParaPagina(pagina - 1)}
                    type="button"
                  >
                    Anterior
                  </button>
                </li>
                <li aria-current="page" className="page-item active">
                  <span className="page-link">
                    {pagina} de {totalPaginas}
                  </span>
                </li>
                <li
                  className={`page-item${pagina >= totalPaginas ? ' disabled' : ''}`}
                >
                  <button
                    className="page-link"
                    disabled={pagina >= totalPaginas}
                    onClick={() => irParaPagina(pagina + 1)}
                    type="button"
                  >
                    Próxima
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </>
      )}
    </section>
  )
}

export default Catalogo
