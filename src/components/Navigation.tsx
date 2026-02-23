import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Calendar, Home, Plus, User, LogIn, Menu, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useState } from 'react'

export default function Navigation() {
  const { user } = useAuth()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const isActive = (path: string) => location.pathname === path

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-2xl font-bold text-blue-600">
              SnapCard123
            </Link>
            
            <div className="hidden md:flex items-center space-x-6">
              <Link
                to="/"
                className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
                  isActive('/') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Home size={18} />
                <span>Início</span>
              </Link>
              
              <Link
                to="/library"
                className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
                  isActive('/library') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <BookOpen size={18} />
                <span>Biblioteca</span>
              </Link>
              
              <Link
                to="/schedule"
                className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
                  isActive('/schedule') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Calendar size={18} />
                <span>Cronograma</span>
              </Link>
              
              <Link
                to="/cards/new"
                className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors bg-blue-600 text-white hover:bg-blue-700 ${
                  isActive('/cards/new') ? 'ring-2 ring-blue-300' : ''
                }`}
              >
                <Plus size={18} />
                <span>Nova Lista de Cartões</span>
              </Link>
            </div>
          </div>

          {/* Desktop User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <Link
                to="/profile"
                className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
                  isActive('/profile') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <User size={18} />
                <span className="hidden md:inline">{user.email}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <LogIn size={18} />
                <span>Entrar</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 py-2">
          <div className="container mx-auto px-4 flex flex-col space-y-1">
            <Link
              to="/"
              onClick={closeMenu}
              className={`flex items-center space-x-2 px-3 py-3 rounded-md transition-colors ${
                isActive('/') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Home size={18} />
              <span>Início</span>
            </Link>
            
            <Link
              to="/library"
              onClick={closeMenu}
              className={`flex items-center space-x-2 px-3 py-3 rounded-md transition-colors ${
                isActive('/library') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BookOpen size={18} />
              <span>Biblioteca</span>
            </Link>
            
            <Link
              to="/schedule"
              onClick={closeMenu}
              className={`flex items-center space-x-2 px-3 py-3 rounded-md transition-colors ${
                isActive('/schedule') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Calendar size={18} />
              <span>Cronograma</span>
            </Link>
            
            <Link
              to="/cards/new"
              onClick={closeMenu}
              className={`flex items-center space-x-2 px-3 py-3 rounded-md transition-colors ${
                isActive('/cards/new') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Plus size={18} />
              <span>Nova Lista de Cartões</span>
            </Link>

            <div className="border-t border-gray-100 my-2 pt-2">
              {user ? (
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className={`flex items-center space-x-2 px-3 py-3 rounded-md transition-colors ${
                    isActive('/profile') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <User size={18} />
                  <span>{user.email}</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex items-center space-x-2 px-3 py-3 rounded-md transition-colors text-gray-600 hover:bg-gray-50"
                >
                  <LogIn size={18} />
                  <span>Entrar</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}