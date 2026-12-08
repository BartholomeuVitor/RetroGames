import { useCallback, useMemo, useState } from 'react'
import { CarrinhoContext } from './carrinhoContext.js'

const CHAVE_CARRINHO = 'retrogames.carrinho'

function lerCarrinhoInicial() {
  let conteudo

  try {
    conteudo = window.localStorage.getItem(CHAVE_CARRINHO)
  } catch (erro) {
    console.error('Não foi possível acessar o carrinho salvo:', erro)
    return {
      itens: [],
      mensagem:
        'Não foi possível acessar o armazenamento local do carrinho.',
    }
  }

  if (conteudo === null) {
    return { itens: [], mensagem: '' }
  }

  let dados
  try {
    dados = JSON.parse(conteudo)
  } catch (erro) {
    console.error('Os dados salvos do carrinho não são um JSON válido:', erro)
    return {
      itens: [],
      mensagem:
        'Os dados salvos do carrinho são inválidos. Ele foi carregado vazio e os dados serão substituídos na próxima alteração.',
    }
  }

  if (!Array.isArray(dados)) {
    return {
      itens: [],
      mensagem:
        'Os dados salvos do carrinho são inválidos. Ele foi carregado vazio e os dados serão substituídos na próxima alteração.',
    }
  }

  const itens = []
  const ids = new Set()
  const dadosValidos = dados.every((item) => {
    const valido =
      item !== null &&
      typeof item === 'object' &&
      Number.isInteger(item.id) &&
      item.id > 0 &&
      Number.isInteger(item.quantidade) &&
      item.quantidade >= 1 &&
      item.quantidade <= 10 &&
      !ids.has(item.id)

    if (valido) {
      ids.add(item.id)
      itens.push({ id: item.id, quantidade: item.quantidade })
    }

    return valido
  })

  if (!dadosValidos) {
    console.error('O carrinho salvo contém itens inválidos ou duplicados.')
    return {
      itens: [],
      mensagem:
        'Os dados salvos do carrinho são inválidos. Ele foi carregado vazio e os dados serão substituídos na próxima alteração.',
    }
  }

  return { itens, mensagem: '' }
}

function CarrinhoProvider({ children }) {
  const [estadoInicial] = useState(lerCarrinhoInicial)
  const [itens, setItens] = useState(estadoInicial.itens)
  const [mensagemArmazenamento, setMensagemArmazenamento] = useState(
    estadoInicial.mensagem,
  )

  const persistirItens = useCallback((novosItens) => {
    setItens(novosItens)

    try {
      window.localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(novosItens))
    } catch (erro) {
      console.error('Não foi possível salvar o carrinho:', erro)
      setMensagemArmazenamento(
        'Não foi possível salvar as alterações do carrinho neste navegador.',
      )
    }
  }, [])

  const adicionarJogo = useCallback(
    (jogo) => {
      if (!jogo || !Number.isInteger(jogo.id) || jogo.id <= 0) {
        throw new Error('Não foi possível identificar este jogo.')
      }

      if (jogo.ativo !== true) {
        throw new Error('Este jogo não está disponível para venda.')
      }

      if (!Number.isInteger(jogo.estoque) || jogo.estoque <= 0) {
        throw new Error('Este jogo está esgotado.')
      }

      const itemExistente = itens.find((item) => item.id === jogo.id)
      const quantidade = (itemExistente?.quantidade ?? 0) + 1

      if (quantidade > 10) {
        throw new Error('O limite é de 10 unidades por jogo.')
      }

      if (quantidade > jogo.estoque) {
        throw new Error('A quantidade no carrinho não pode superar o estoque atual.')
      }

      persistirItens(
        itemExistente
          ? itens.map((item) =>
              item.id === jogo.id ? { ...item, quantidade } : item,
            )
          : [...itens, { id: jogo.id, quantidade: 1 }],
      )
    },
    [itens, persistirItens],
  )

  const alterarQuantidade = useCallback(
    (id, quantidade, estoque, ativo) => {
      const itemExistente = itens.find((item) => item.id === id)

      if (!itemExistente) {
        throw new Error('Este jogo não está no carrinho.')
      }

      if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10) {
        throw new Error('Informe uma quantidade entre 1 e 10.')
      }

      if (!Number.isInteger(estoque) || estoque < 0) {
        throw new Error('Não foi possível confirmar o estoque atual do jogo.')
      }

      if (
        quantidade > itemExistente.quantidade &&
        (ativo !== true || quantidade > estoque)
      ) {
        throw new Error(
          ativo !== true
            ? 'Este jogo não está disponível para venda.'
            : 'A quantidade não pode superar o estoque atual.',
        )
      }

      persistirItens(
        itens.map((item) =>
          item.id === id ? { ...item, quantidade } : item,
        ),
      )
    },
    [itens, persistirItens],
  )

  const removerJogo = useCallback(
    (id) => {
      persistirItens(itens.filter((item) => item.id !== id))
    },
    [itens, persistirItens],
  )

  const dispensarMensagemArmazenamento = useCallback(() => {
    setMensagemArmazenamento('')
  }, [])

  const valor = useMemo(
    () => ({
      itens,
      quantidadeTotal: itens.reduce(
        (total, item) => total + item.quantidade,
        0,
      ),
      mensagemArmazenamento,
      adicionarJogo,
      alterarQuantidade,
      removerJogo,
      dispensarMensagemArmazenamento,
    }),
    [
      itens,
      mensagemArmazenamento,
      adicionarJogo,
      alterarQuantidade,
      removerJogo,
      dispensarMensagemArmazenamento,
    ],
  )

  return (
    <CarrinhoContext.Provider value={valor}>
      {children}
    </CarrinhoContext.Provider>
  )
}

export default CarrinhoProvider
