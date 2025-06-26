import { BrowserRouter } from 'react-router-dom'
import './App.css'
import { AppRouter } from './app/AppRouter'
import Footer from './shared/components/Footer/Footer'
import Header from './shared/components/Header/Header'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from './app/store'
import { fetchMe } from './features/auth/model/authSlice'

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector((state: RootState) => state.auth.accessToken);

  useEffect(() => {
    if (token) dispatch(fetchMe());
  }, [token, dispatch]);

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
