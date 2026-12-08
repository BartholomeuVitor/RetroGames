import { useCallback, useEffect, useMemo, useState } from 'react'
import { obterMensagemErro } from '../api/erros.js'
import { autenticacaoApi } from '../api/servicos.js'
import { AutenticacaoContext } from './autenticacaoContext.js'

function AutenticacaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true

    function expirarSessao() {
      setUsuario(null)
    }

    async function carregarUsuarioAtual() {
      try {
        const usuarioAtual = await autenticacaoApi.usuarioAtual()
        if (ativo) {
          setUsuario(usuarioAtual)
        }
      } catch (erro) {
        if (erro?.response?.status !== 401) {
          console.error(
            'Não foi possível verificar a sessão:',
            obterMensagemErro(erro),
          )
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    window.addEventListener('sessao:expirada', expirarSessao)
    carregarUsuarioAtual()

    return () => {
      ativo = false
      window.removeEventListener('sessao:expirada', expirarSessao)
    }
  }, [])

  const entrar = useCallback(async (email, senha) => {
    const usuarioAutenticado = await autenticacaoApi.entrar(email, senha)
    setUsuario(usuarioAutenticado)
    return usuarioAutenticado
  }, [])

  const cadastrar = useCallback(async (dados) => {
    const novoUsuario = await autenticacaoApi.cadastrar(dados)
    setUsuario(novoUsuario)
    return novoUsuario
  }, [])

  const sair = useCallback(async () => {
    await autenticacaoApi.sair()
    setUsuario(null)
  }, [])

  const valor = useMemo(
    () => ({
      usuario,
      carregando,
      estaAutenticado: Boolean(usuario),
      ehAdministrador: usuario?.perfil === 'Administrador',
      entrar,
      cadastrar,
      sair,
    }),
    [usuario, carregando, entrar, cadastrar, sair],
  )

  return (
    <AutenticacaoContext.Provider value={valor}>
      {children}
    </AutenticacaoContext.Provider>
  )
}

export default AutenticacaoProvider
