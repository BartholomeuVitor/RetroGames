import { useContext } from 'react'
import { CarrinhoContext } from '../contexts/carrinhoContext.js'

export function useCarrinho() {
  const contexto = useContext(CarrinhoContext)

  if (contexto === null) {
    throw new Error('useCarrinho deve ser usado dentro de CarrinhoProvider.')
  }

  return contexto
}
