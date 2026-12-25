import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { PublicOnly, RequireAuth } from './auth/guards'
import LoginPage from './auth/LoginPage'
import RegisterPage from './auth/RegisterPage'
import { bootstrapSession, startSessionWatchers } from './auth/session'
import { Toast } from './components/Toast'
import AppLayout from './layout/AppLayout'

export default function App() {
  useEffect(() => {
    void bootstrapSession()
    return startSessionWatchers()
  }, [])

  return (
    <>
      <Routes>
        <Route element={<PublicOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/*" element={<AppLayout />} />
        </Route>
      </Routes>
      <Toast />
    </>
  )
}
