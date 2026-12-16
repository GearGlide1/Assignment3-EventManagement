import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import '@fontsource-variable/inter/index.css'
import './styles.css'
import { AuthProvider } from './context/Auth'
import App from './App'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
      <Toaster position="bottom-center" />
    </AuthProvider>
  </BrowserRouter>,
)
