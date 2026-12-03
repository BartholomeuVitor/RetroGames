import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const url = erro.config?.url?.split('?')[0]?.toLowerCase()

    const rotasIgnoradas = [
      '/autenticacao/eu',
      '/autenticacao/login',
    ]

    if (
      erro.response?.status === 401 &&
      !rotasIgnoradas.includes(url)
    ) {
      window.dispatchEvent(new Event('sessao:expirada'))
    }

    return Promise.reject(erro)
  },
)

export default api