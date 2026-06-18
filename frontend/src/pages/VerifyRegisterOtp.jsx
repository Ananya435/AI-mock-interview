import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import Container from '../components/common/Container'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import useAuth from '../hooks/useAuth'

export default function VerifyRegisterOtp() {
  const location = useLocation()
  const navigate = useNavigate()
  const { verifyRegisterOtp } = useAuth() || {}
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit } = useForm({
    defaultValues: {
      email: location.state?.email || '',
      otp: '',
    },
  })

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      const res = await verifyRegisterOtp(data)
      toast.success(res?.message || 'Email verified')
    } catch (err) {
      toast.error(err?.message || 'OTP verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container>
      <div className="mx-auto max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/85 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
        <div className="space-y-2 pb-6">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Verify email</p>
          <h2 className="text-3xl font-semibold text-white">Enter registration OTP</h2>
          <p className="text-slate-400">Check your email for the 6-digit OTP to complete account setup.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Email" type="email" {...register('email', { required: true })} />
          <Input label="OTP" inputMode="numeric" maxLength="6" {...register('otp', { required: true })} />
          <Button type="submit" disabled={loading}>{loading ? 'Verifying...' : 'Verify and continue'}</Button>
        </form>

        <button type="button" onClick={() => navigate('/register')} className="mt-5 text-sm text-cyan-300 hover:text-cyan-200">
          Use a different email
        </button>
      </div>
    </Container>
  )
}
