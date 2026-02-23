import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Home from './pages/Home'
import Library from './pages/Library'
import StudySession from './pages/StudySession'
import Schedule from './pages/Schedule'
import CreateCard from './pages/CreateCard'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Navigation from './components/Navigation'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navigation />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/library" element={<Library />} />
              <Route path="/study/:id" element={<StudySession />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/cards/new" element={<CreateCard />} />
              <Route path="/cards/:id/edit" element={<CreateCard />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App