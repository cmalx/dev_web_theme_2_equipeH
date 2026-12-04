import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
    const { user, isAdmin } = useAuth();

    if (user === undefined) return <p>Chargement...</p>;
    if (user === null) return <p>Accès refusé : veuillez vous connecter.</p>;
    if (adminOnly && !isAdmin) return <p>Accès refusé : administrateur requis.</p>;

    return children;
}