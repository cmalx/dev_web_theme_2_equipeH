import { useEffect, useState } from "react"

export default function Login() {
    const [user, setUser] = useState();
    const [token, setToken] = useState(localStorage.getItem('token'));

    useEffect(() => {
        if (token) {
            const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
            const payload = JSON.parse(atob(base>64));
            fetch("http://localhost:3000/api/users/" + payload.sub, {
                headers: {
                    "authorization": "Bearer " + token
                }
            })
                .then((response) => response.json())
                .then((data) => {
                    setUser(data)
                    localStorage.setItem('token', token);
                });
        } else {
            setUser(null);
            localStorage.removeItem('token');
        }
    }, [token]);

    function handleLogin(formEvent) {
        formEvent.preventDefault();
        const formdata = new FormData(formEvent.currentTarget);
        fetch("http://localhost:3000/api/security/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: formdata.get('email'),
                password: formdata.get('password')
            })
        })
            .then((response) => {
                if (!response.ok)  throw new Error("Identifiants invalides");
                return response.json();
            })
            .then(data => {
                if (data.token) setToken(data.token);
            })
            .catch((error) => console.error(error.message))
    }

    return <>
        {!user && <form onSubmit={handleLogin}>
            <input name="email" />
            <input name="password" type="password" />
            <input type="submit" value="Se connecter" />
        </form>}
        {user && <p>User connected: {JSON.stringify(user)}
            <button onClick={() => setToken(null)}>logout</button>
        </p>}
    </>
}