import { Routes, Route } from 'react-router-dom'
import { MarketingLayout } from './layouts/MarketingLayout'
import { DashboardLayout } from './layouts/DashboardLayout'
import Landing from './pages/Landing'
import Demo from './pages/Demo'
import Login from './pages/Login'
import Overview from './pages/dashboard/Overview'
import Feed from './pages/dashboard/Feed'
import Breakdown from './pages/dashboard/Breakdown'
import Sites from './pages/dashboard/Sites'

export default function App() {
  return (
    <Routes>
      <Route element={<MarketingLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/login" element={<Login />} />
      </Route>
      <Route path="/dash" element={<DashboardLayout />}>
        <Route index element={<Overview />} />
        <Route path="feed" element={<Feed />} />
        <Route path="breakdown" element={<Breakdown />} />
        <Route path="sites" element={<Sites />} />
      </Route>
    </Routes>
  )
}
