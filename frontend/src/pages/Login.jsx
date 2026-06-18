import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import Container from '../components/common/Container'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import useAuth from '../hooks/useAuth'

export default function Login() {
  const { register, handleSubmit } = useForm()
  const { login } = useAuth() || {}
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      const res = await login(data)
      toast.success(res?.message || 'Login OTP sent')
      navigate('/verify-login-otp', { state: { email: data.email } })
    } catch (err) {
      toast.error(err?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container>
      <div className="mx-auto max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/85 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
        <div className="space-y-2 pb-6">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Welcome back</p>
          <h2 className="text-3xl font-semibold text-white">Login to your account</h2>
          <p className="text-slate-400">Enter your credentials to access your AI interview dashboard.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Email" type="email" {...register('email', { required: true })} />
          <Input label="Password" type="password" {...register('password', { required: true })} />
          <Button type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</Button>
        </form>
      </div>
    </Container>
  )
}
