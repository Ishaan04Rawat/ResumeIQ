import React,{useState} from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'

const Login = () => {

    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ error, setError ] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        const result = await handleLogin({email,password})
        if (result?.ok) {
            navigate('/dashboard')
            return
        }
        setError(result?.message || "Unable to login.")
    }

    if(loading){
        return (
            <main className='loading-screen'>
                <div className='loading-card'>
                    <div className='loader' />
                    <h2 className='loading-title'>Signing you in</h2>
                    <p className='loading-text'>Verifying credentials and preparing your dashboard.</p>
                </div>
            </main>
        )
    }


    return (
        <main className='auth-page'>
            <div className="form-container">
                <h1 className='auth-title'>Welcome back</h1>
                <p className='auth-subtitle'>Sign in to continue building your interview strategy.</p>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            onChange={(e) => { setEmail(e.target.value) }}
                            type="email" id="email" name='email' placeholder='Enter email address' />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            onChange={(e) => { setPassword(e.target.value) }}
                            type="password" id="password" name='password' placeholder='Enter password' />
                    </div>
                    <button className='button primary-button' >Login</button>
                </form>
                {error && <p className='auth-error'>{error}</p>}
                <p>Don't have an account? <Link to={"/register"} >Register</Link> </p>
            </div>
        </main>
    )
}

export default Login