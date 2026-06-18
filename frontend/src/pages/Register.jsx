import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import Container from '../components/common/Container'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import useAuth from '../hooks/useAuth'

export default function Register() {
  const { register, handleSubmit } = useForm()
  const { register: registerUser } = useAuth() || {}
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      const res = await registerUser(data)
      toast.success(res?.message || 'Registration OTP sent')
      navigate('/verify-register-otp', { state: { email: data.email } })
    } catch (err) {
      toast.error(err?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container>
      <div className="mx-auto max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-fuchsia-500/10 backdrop-blur-xl">
        <div className="space-y-2 pb-6">
          <p className="text-sm uppercase tracking-[0.35em] text-fuchsia-300">Get started</p>
          <h2 className="text-3xl font-semibold text-white">Create your account</h2>
          <p className="text-slate-400">Sign up and start practicing AI-powered interview coaching.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Name" {...register('name', { required: true })} />
          <Input label="Email" type="email" {...register('email', { required: true })} />
          <Input label="Password" type="password" {...register('password', { required: true })} />
          <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</Button>
        </form>
      </div>
    </Container>
  )
}
