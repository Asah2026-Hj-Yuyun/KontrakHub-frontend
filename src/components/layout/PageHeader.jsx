import { Button } from '../ui/button'

export default function PageHeader ({ title, subtitle, onReload }) {
  return (
    <div className='flex items-start justify-between mb-6'>
      <div>
        <h1 className='text-2xl font-bold'>{title}</h1>
        <p className='text-sm text-slate-500'>{subtitle}</p>
      </div>
      {onReload && (
        <Button
          className='bg-slate-900 text-white hover:bg-slate-800'
          onClick={onReload}
        >
          Muat Ulang
        </Button>
      )}
    </div>
  )
}
