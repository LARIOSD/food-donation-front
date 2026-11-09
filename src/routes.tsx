import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { DonationPage } from './pages/DonationPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DonationPage />} />
        <Route path="*" element={<DonationPage />} />
      </Routes>
    </BrowserRouter>
  )
}
