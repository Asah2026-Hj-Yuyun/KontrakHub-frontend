import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '../components/ui/card'

export default function LoginPage ({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState('')

  async function handleSubmit (e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onLogin(email, password)
    } catch (err) {
      setError(err.message || 'Gagal masuk ke sistem')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center p-4'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <CardTitle className='text-2xl'>KontrakHub</CardTitle>
          <CardDescription>
            Sistem Monitoring Kontrakan Hj. Yuyun
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <p className='mb-4 p-3 text-sm bg-red-100 text-red-700 rounded-md'>
              {error}
            </p>
          )}
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='email'>Email</Label>
              <Input
                id='email'
                type='email'
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder='email@gmail.com'
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='password'>Kata Sandi</Label>
              <Input
                id='password'
                type='password'
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder='••••••••'
              />
            </div>
            <Button type='submit' disabled={loading} className='w-full'>
              {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
            </Button>
          </form>
          <p className='text-xs text-muted-foreground mt-4'>
            Pastikan backend lokal aktif di port 4000.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
