import { AuthProvider, useAuth } from './views/AuthContext'
import Login from './views/login'
import ShoppingLists from './views/ShoppingLists'
import Recipes from './views/recipes'
import Admin from './views/Admin'
import './App.css'

function AppContent() {
  const {user, logout, isAdmin } = useAuth()

  if (user === undefined) return <p>Chargement de la session...</p>

  if (user === null) return <Login />

  return (
    <>
      <div style={{ textAlign: "center", padding: "10px", background: "#222", color: "#fff" }}>
        Connecté en tant que <strong>{user.email}</strong> ({user.role})
        <button onClick={logout} style={{ marginLeft: "15px", cursor: "pointer"}}>
          Se déconnecter
        </button>
      </div>

      <Recipes />
      <ShoppingLists />

      {/* Le composant Admin n'est chargé QUE si l'utilisateur est admin */}
      {isAdmin && <Admin />}
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App