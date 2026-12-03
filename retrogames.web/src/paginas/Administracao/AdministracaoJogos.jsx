import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { obterMensagemErro } from '../../api/erros.js'
import { jogoApi } from '../../api/servicos.js'
import {
  Carregando,
  EstadoVazio,
  MensagemErro,
} from '../../componentes/MensagensEstado.jsx'

const TAMANHO_PAGINA = 12

function AdministracaoJogos() {
  const [searchParams, setSearchParams] = useSearchParams()
  const busca = searchParams.get('busca') ?? ''
  const paginaInformada = Number(searchParams.get('pagina'))
  const pagina = Number.isInteger(paginaInformada) && paginaInformada > 0
    ? paginaInformada
    : 1
  const incluirInativos = searchParams.get('incluirInativos') !== 'false'

  const [resultado, setResultado] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erroCarregamento, setErroCarregamento] = useState('')
  const [mensagemErro, setMensagemErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [idDesativando, setIdDesativando] = useState(null)

  useEffect(() => {
    let ativo = true

    async function carregarJogos() {
      setCarregando(true)
      setErroCarregamento('')

      try {
        const dados = await jogoApi.listar({
          busca: busca || undefined,
          pagina,
          tamanhoPagina: TAMANHO_PAGINA,
          incluirInativos,
        })

        if (ativo) {
          setResultado(dados)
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

    carregarJogos()

    return () => {
      ativo = false
    }
  }, [busca, pagina, incluirInativos, tentativa])

  function atualizarParametros(valores) {
    const novosParametros = new URLSearchParams(searchParams)

    Object.entries(valores).forEach(([chave, valor]) => {
      const texto = String(valor)
      if (texto) {
        novosParametros.set(chave, texto)
      } else {
        novosParametros.delete(chave)
      }
    })

    setSearchParams(novosParametros)
  }

  function tentarCarregarJogos() {
    setCarregando(true)
    setTentativa((valor) => valor + 1)
  }

  async function desativarJogo(jogo) {
    const confirmou = window.confirm(
      `Deseja desativar o jogo "${jogo.nome}"?`,
    )

    if (!confirmou) {
      return
    }

    setIdDesativando(jogo.id)
    setMensagemErro('')

    try {
      await jogoApi.desativar(jogo.id)
      tentarCarregarJogos()
    } catch (erro) {
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setIdDesativando(null)
    }
  }

  const jogos = resultado?.itens ?? []
  const totalItens = resultado?.totalItens ?? 0
  const totalPaginas = resultado?.totalPaginas ?? 0

  return (
    <section>
      <header className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h1 className="mb-0">Administração de Jogos</h1>
        <Link className="btn btn-primary" to="/admin/jogos/novo">
          Novo Jogo
        </Link>
      </header>

      {mensagemErro && (
        <div className="alert alert-danger" role="alert">
          {mensagemErro}
        </div>
      )}

      <form
        className="row g-3 align-items-end mb-4"
        onSubmit={(evento) => {
          evento.preventDefault()
          const dadosFormulario = new FormData(evento.currentTarget)
          const buscaDigitada = String(
            dadosFormulario.get('busca') ?? '',
          ).trim()
          atualizarParametros({ busca: buscaDigitada, pagina: 1 })
        }}
      >
        <div className="col-12 col-md-8">
          <label className="form-label" htmlFor="busca-jogo-admin">
            Buscar por nome
          </label>
          <input
            className="form-control"
            defaultValue={busca}
            id="busca-jogo-admin"
            key={busca}
            name="busca"
            placeholder="Digite o nome do jogo"
            type="search"
          />
        </div>
        <div className="col-12 col-md-4">
          <div className="form-check">
            <input
              checked={incluirInativos}
              className="form-check-input"
              id="incluir-inativos"
              onChange={(evento) =>
                atualizarParametros({
                  incluirInativos: evento.target.checked,
                  pagina: 1,
                })
              }
              type="checkbox"
            />
            <label className="form-check-label" htmlFor="incluir-inativos">
              Incluir jogos inativos
            </label>
          </div>
        </div>
        <div className="col-12">
          <button className="btn btn-outline-primary" type="submit">
            Buscar
          </button>
        </div>
      </form>

      {carregando && <Carregando mensagem="Carregando jogos..." />}
      {erroCarregamento && (
        <MensagemErro
          aoTentarNovamente={tentarCarregarJogos}
          mensagem={erroCarregamento}
        />
      )}

      {!carregando && !erroCarregamento && (
        <>
          <p className="mb-3 text-secondary">
            {totalItens} {totalItens === 1 ? 'jogo encontrado' : 'jogos encontrados'}
          </p>

          {jogos.length === 0 ? (
            <EstadoVazio mensagem="Nenhum jogo encontrado." />
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover align-middle">
                <thead>
                  <tr>
                    <th scope="col">Nome</th>
                    <th scope="col">Ano</th>
                    <th scope="col">Plataforma</th>
                    <th scope="col">Situação</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {jogos.map((jogo) => (
                    <tr key={jogo.id}>
                      <td>{jogo.nome}</td>
                      <td>{jogo.ano}</td>
                      <td>{jogo.nomePlataforma}</td>
                      <td>
                        <span
                          className={`badge ${
                            jogo.ativo ? 'text-bg-success' : 'text-bg-secondary'
                          }`}
                        >
                          {jogo.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-2">
                          <Link
                            className="btn btn-sm btn-outline-primary"
                            to={`/admin/jogos/${jogo.id}/editar`}
                          >
                            Editar
                          </Link>
                          {jogo.ativo && (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              disabled={idDesativando !== null}
                              onClick={() => desativarJogo(jogo)}
                              type="button"
                            >
                              {idDesativando === jogo.id
                                ? 'Desativando...'
                                : 'Desativar'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPaginas > 1 && (
            <nav aria-label="Paginação da administração de jogos" className="mt-4">
              <ul className="pagination justify-content-center">
                <li className={`page-item${pagina <= 1 ? ' disabled' : ''}`}>
                  <button
                    className="page-link"
                    disabled={pagina <= 1}
                    onClick={() => atualizarParametros({ pagina: pagina - 1 })}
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
                  className={`page-item${
                    pagina >= totalPaginas ? ' disabled' : ''
                  }`}
                >
                  <button
                    className="page-link"
                    disabled={pagina >= totalPaginas}
                    onClick={() => atualizarParametros({ pagina: pagina + 1 })}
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

export default AdministracaoJogos
