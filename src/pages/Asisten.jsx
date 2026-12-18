import {useState} from 'react'
import {monitoringRequest} from '../services/api'

export default function Asisten(){
  const [text,setText]=useState('')
  const [result,setResult]=useState(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function ask(pesan){
    if(!pesan.trim()||busy)return
    setText(pesan); setBusy(true); setError(''); setResult(null)
    try{setResult(await monitoringRequest('/assistant','POST',{pesan}))}
    catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  return <section className="mx-auto max-w-3xl space-y-6 py-4 text-slate-900">
    <h1 className="text-2xl font-bold">Asisten KontrakHub</h1>
    <form className="space-y-4 rounded-xl border border-slate-200 bg-white p-6" onSubmit={e=>{e.preventDefault();ask(text)}}>
      <label htmlFor="ask" className="block font-medium">Tanyakan ketersediaan atau fasilitas unit</label>
      <textarea id="ask" disabled={busy} required maxLength={500} rows={3} className="w-full rounded-lg border border-slate-300 p-3" value={text} onChange={e=>{setText(e.target.value);setResult(null);setError('')}}/>
      <div className="flex flex-wrap gap-2">{['Masih ada unit kosong?','Aya kontrakan kosong?','Unit 2 kosong nggak?','Fasilitas unit 2 apa saja?'].map(q=><button type="button" className="rounded-lg bg-slate-100 px-3 py-2 text-sm hover:bg-slate-200" disabled={busy} key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
      <button className="rounded-lg bg-emerald-700 px-5 py-3 font-medium text-white disabled:opacity-50" disabled={!text.trim()||busy}>{busy?'Memeriksa…':'Tanyakan'}</button>
    </form>
    <div aria-live="polite">{error&&<p role="alert" className="text-red-700">{error}</p>}
    {result&&<article className="space-y-3 rounded-xl bg-emerald-50 p-6"><p className="text-lg">{result.jawaban}</p>
    <p className="text-sm text-emerald-900">{result.sumber} · {result.intent} · Skor model {(result.confidence*100).toFixed(1)}%</p></article>}</div>
  </section>
}
