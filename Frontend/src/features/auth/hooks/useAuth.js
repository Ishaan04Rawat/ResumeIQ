import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout, getMe, updateProfile, changePassword } from "../services/auth.api";



export const useAuth = () => {

    const context = useContext(AuthContext)
    const { user, setUser, loading, setLoading } = context


    const handleLogin = async ({ email, password }) => {
        setLoading(true)
        try {
            const data = await login({ email, password })
            setUser(data.user)
            return { ok: true }
        } catch (err) {
            const message = err?.response?.data?.message || "Login failed. Please try again."
            return { ok: false, message }
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async ({ username, email, password }) => {
        setLoading(true)
        try {
            const data = await register({ username, email, password })
            setUser(data.user)
            return { ok: true }
        } catch (err) {
            const message = err?.response?.data?.message || "Registration failed. Please try again."
            return { ok: false, message }
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        setLoading(true)
        try {
            await logout()
            setUser(null)
        } catch (err) {

        } finally {
            setLoading(false)
        }
    }

    const handleUpdateProfile = async ({ username, email, avatarUrl }) => {
        setLoading(true)
        try {
            const data = await updateProfile({ username, email, avatarUrl })
            setUser(data.user)
            return { ok: true, message: data.message, user: data.user }
        } catch (err) {
            return { ok: false, message: err?.response?.data?.message || "Failed to update profile." }
        } finally {
            setLoading(false)
        }
    }

    const handleChangePassword = async ({ currentPassword, newPassword }) => {
        setLoading(true)
        try {
            const data = await changePassword({ currentPassword, newPassword })
            return { ok: true, message: data.message }
        } catch (err) {
            return { ok: false, message: err?.response?.data?.message || "Failed to change password." }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {

        const getAndSetUser = async () => {
            try {

                const data = await getMe()
                setUser(data.user)
            } catch (err) {
                setUser(null)
            } finally {
                setLoading(false)
            }
        }

        getAndSetUser()

    }, [])

    return { user, loading, handleRegister, handleLogin, handleLogout, handleUpdateProfile, handleChangePassword }
}