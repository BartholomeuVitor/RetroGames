import { Link } from 'react-router-dom'

function NaoEncontrada() {
  return (
    <section className="py-5 text-center">
      <h1 className="display-5">Página não encontrada</h1>
      <p className="lead text-secondary">
        Não encontramos a página que você está procurando.
      </p>
      <Link className="btn btn-primary" to="/">
        Voltar ao catálogo
      </Link>
    </section>
  )
}

export default NaoEncontrada
