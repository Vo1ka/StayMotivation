import { Weekly } from './features/week/Weekly'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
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
    <Routes>
      <Route path="/" element={<Weekly key={token || 'demo'} token={token} />} />
      <Route path="/dashboard" element={<Weekly key={token || 'demo'} token={token} />} />
      <Route path="/demo" element={<Weekly key="demo" token={null} />} />
      <Route path="*" element={<div className="app-layout">
      <Header />
        <main className="main-content"> 
            <AppRouter />
        </main>
        <Footer />
    </div>} />
    </Routes>
    </BrowserRouter>
  )
}

export default App
