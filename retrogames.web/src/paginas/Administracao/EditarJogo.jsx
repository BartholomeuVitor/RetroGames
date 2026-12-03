import { useParams } from 'react-router-dom'
import FormularioJogo from './FormularioJogo.jsx'

function EditarJogo() {
  const { id } = useParams()
  const jogoId = Number(id)

  if (!Number.isInteger(jogoId) || jogoId <= 0) {
    return (
      <div className="alert alert-danger" role="alert">
        O identificador do jogo é inválido.
      </div>
    )
  }

  return <FormularioJogo jogoId={jogoId} />
}

export default EditarJogo
