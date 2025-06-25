import { BrowserRouter } from 'react-router-dom'
import './App.css'
import { AppRouter } from './app/AppRouter'
import Footer from './shared/components/Footer/Footer'
import Header from './shared/components/Header/Header'

function App() {

  return ( 
  <BrowserRouter>
    <div className="app-layout">
      <Header />
        <main className="main-content"> 
            <AppRouter />
        </main>
        <Footer />
    </div>
    </BrowserRouter>
  )
}

export default App
