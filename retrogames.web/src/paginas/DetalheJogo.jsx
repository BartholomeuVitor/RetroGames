import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obterMensagemErro } from '../api/erros.js'
import { jogoApi } from '../api/servicos.js'
import { Carregando, MensagemErro } from '../componentes/MensagensEstado.jsx'
import { useCarrinho } from '../hooks/useCarrinho.js'
import { formatarPreco } from '../lib/formato.js'

function DetalheJogo() {
  const { id } = useParams()
  const [jogo, setJogo] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [mensagemErro, setMensagemErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [mensagemCarrinho, setMensagemCarrinho] = useState('')
  const [adicionado, setAdicionado] = useState(false)
  const { adicionarJogo } = useCarrinho()

  useEffect(() => {
    let ativo = true

    async function carregarJogo() {
      setCarregando(true)
      setMensagemErro('')

      try {
        const dados = await jogoApi.buscarPorId(id)
        if (ativo) {
          setJogo(dados)
        }
      } catch (erro) {
        if (ativo) {
          setMensagemErro(obterMensagemErro(erro))
          setJogo(null)
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    carregarJogo()

    return () => {
      ativo = false
    }
  }, [id, tentativa])

  function tentarNovamente() {
    setTentativa((valor) => valor + 1)
  }

  function adicionarAoCarrinho() {
    setMensagemCarrinho('')
    setAdicionado(false)

    try {
      adicionarJogo(jogo)
      setAdicionado(true)
    } catch (erro) {
      setMensagemCarrinho(erro.message)
    }
  }

  if (carregando) {
    return <Carregando mensagem="Carregando detalhes do jogo..." />
  }

  if (mensagemErro) {
    return (
      <div>
        <MensagemErro
          aoTentarNovamente={tentarNovamente}
          mensagem={mensagemErro}
        />
        <Link className="btn btn-outline-primary" to="/">
          Voltar ao catálogo
        </Link>
      </div>
    )
  }

  if (!jogo) {
    return (
      <div>
        <MensagemErro
          aoTentarNovamente={tentarNovamente}
          mensagem="Não foi possível carregar os dados do jogo."
        />
        <Link className="btn btn-outline-primary" to="/">
          Voltar ao catálogo
        </Link>
      </div>
    )
  }

  const descricao = jogo.descricao?.trim() || 'Descrição não disponível.'
  const generos = jogo.generos?.map((genero) => genero.nome).join(', ')

  return (
    <article>
      <Link className="btn btn-link mb-3 px-0" to="/">
        Voltar ao catálogo
      </Link>

      <header className="mb-4">
        <h1 className="display-5 fw-bold">{jogo.nome}</h1>
        <p className="lead text-secondary">{jogo.ano}</p>
      </header>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <section className="card h-100">
            <div className="card-body">
              <h2 className="h4">Sobre o jogo</h2>
              <p className="mb-0">{descricao}</p>
            </div>
          </section>
        </div>
        <div className="col-12 col-lg-4">
          <section className="card h-100">
            <div className="card-body">
              <h2 className="h4">Informações</h2>
              <dl className="row mb-0">
                <dt className="col-sm-5">Plataforma</dt>
                <dd className="col-sm-7">{jogo.nomePlataforma}</dd>

                <dt className="col-sm-5">Condição</dt>
                <dd className="col-sm-7">{jogo.descricaoCondicao}</dd>

                <dt className="col-sm-5">Gêneros</dt>
                <dd className="col-sm-7">{generos || 'Não informado'}</dd>

                <dt className="col-sm-5">Preço</dt>
                <dd className="col-sm-7">{formatarPreco(jogo.preco)}</dd>

                <dt className="col-sm-5">Estoque</dt>
                <dd className="col-sm-7">{jogo.estoque}</dd>
              </dl>
              {!jogo.ativo && (
                <p className="mt-3 mb-0 text-danger" role="alert">
                  Este jogo não está disponível para venda.
                </p>
              )}
              {jogo.ativo && jogo.estoque <= 0 && (
                <p className="mt-3 mb-0 text-danger" role="alert">
                  Este jogo está esgotado.
                </p>
              )}
              {mensagemCarrinho && (
                <p className="mt-3 mb-0 text-danger" role="alert">
                  {mensagemCarrinho}
                </p>
              )}
              {adicionado && (
                <div className="mt-3" role="status">
                  <p className="mb-2 text-success">
                    Jogo adicionado ao carrinho.
                  </p>
                  <Link className="btn btn-sm btn-outline-primary" to="/carrinho">
                    Ir para o carrinho
                  </Link>
                </div>
              )}
              <button
                className="btn btn-primary mt-3"
                disabled={!jogo.ativo || jogo.estoque <= 0}
                onClick={adicionarAoCarrinho}
                type="button"
              >
                Adicionar ao carrinho
              </button>
            </div>
          </section>
        </div>
      </div>
    </article>
  )
}

export default DetalheJogo
