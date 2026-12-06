import { useAuth } from './AuthContext';

export default function Login() {
    const { login } = useAuth();

    function handleLogin(formEvent) {
        formEvent.preventDefault();
        const formdata = new FormData(formEvent.currentTarget);

        login(formdata.get('email'), formdata.get('password'))
            .catch(err => alert("Erreur : " + err.message));
    }
    
    return (
        <form onSubmit={handleLogin} style={{ textAlign: 'center', marginTop: '50px' }}>
            <h2>Connexion</h2>
            <div>
                <input name="email" placeholder="Email" required />
            </div>
            <div>
                <input name="password" type="password" placeholder="Mot de passe" required />
            </div>
            <button type="submit" style={{ marginTop: '10px' }}>
                Se connecter
            </button>
        </form>
    )
}