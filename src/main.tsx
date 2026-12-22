import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { aplicarEscala, lerEscala } from './lib/escala'
import './styles.css'

// Aplica o ajuste de tela antes do primeiro render (o inline script do index.html
// já adianta isso antes do CSS/JS carregar; aqui garante o estado do React).
aplicarEscala(lerEscala())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
