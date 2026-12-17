import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowRight, MapPin, Clock, Download, MessageCircle, CheckCircle2, Eye, X, ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { api, resolveImage } from '../../lib/api'
export function ResourceCard({title,topic='Civic foundations',time='12 min',slug,readLabel='read',meta,to,image,excerpt}){const label=meta!=null?meta:(readLabel==='read'?`${time} read`:`${readLabel}: ${time}`);const inner=<>{image&&<img src={resolveImage(image)} alt="" className="mb-4 h-36 w-full rounded-md border-2 border-navy object-cover"/>}<p className="eyebrow">{topic}</p><h3 className="mt-4 text-2xl leading-tight">{title}</h3>{excerpt&&<p className="mt-2 text-sm leading-6 text-ink/75">{excerpt}</p>}<div className="mt-8 flex items-center justify-between border-t-2 border-navy/10 pt-4 text-sm font-bold text-navy"><span>{label}</span><ArrowUpRight className="transition group-hover:translate-x-1 group-hover:-translate-y-1"/></div></>;const href=to||(slug?`/blog/${slug}`:'');return href?<Link to={href} className="card group flex flex-col justify-between p-6">{inner}</Link>:<article className="card group p-6">{inner}</article>}
export function ArticleCard({tag='EXPLAINED',title,excerpt,time='4 min read',slug,image}){const inner=<>{image&&<img src={resolveImage(image)} alt="" className="mb-4 h-40 w-full rounded-md border-2 border-navy object-cover"/>}<p className="eyebrow">{tag}</p><h3 className="mt-2 text-2xl leading-tight">{title}</h3><p className="mt-2 text-sm leading-6 text-ink/75">{excerpt}</p><div className="mt-3 flex items-center gap-2 text-xs font-bold text-ink/60"><Clock size={14}/>{time}</div></>;return slug?<Link to={`/updates/${slug}`} className="block border-b-2 border-navy/10 py-6 transition first:pt-0 hover:opacity-80">{inner}</Link>:<article className="border-b-2 border-navy/10 py-6 first:pt-0">{inner}</article>}
export function EventCard({date='',title,place='',type='Workshop',past=false,image,images,description,link}){
  const pics=(images&&images.length?images:(image?[image]:[])).filter(Boolean)
  const cover=pics[0]
  const extra=pics.slice(1,4)
  const [open,setOpen]=useState(false)
  const [photo,setPhoto]=useState(0)
  useEffect(()=>{
    if(!open)return
    setPhoto(0)
    const onKey=e=>{
      if(e.key==='Escape')setOpen(false)
      if(pics.length<2)return
      if(e.key==='ArrowLeft')setPhoto(i=>(i-1+pics.length)%pics.length)
      if(e.key==='ArrowRight')setPhoto(i=>(i+1)%pics.length)
    }
    window.addEventListener('keydown',onKey)
    return()=>window.removeEventListener('keydown',onKey)
  },[open,pics.length])
  return <>
    <article role="button" tabIndex={0} onClick={()=>setOpen(true)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setOpen(true)}}} aria-label={'Open '+title} className={`card flex h-full cursor-pointer flex-col overflow-hidden text-left ${past?'opacity-90':''}`}>
      <div className="relative border-b-2 border-navy bg-paper">
        {cover?<div className="relative"><div className="pt-[75%]"/><img src={resolveImage(cover)} alt="" className="absolute inset-0 h-full w-full object-contain"/></div>:<div className="flex h-40 flex-col items-center justify-center gap-1 text-navy/45"><ImageIcon size={22}/><p className="text-[10px] font-bold uppercase leading-3 tracking-[.12em]">Photo coming soon</p></div>}
        {date&&<div className={`absolute left-3 top-3 whitespace-nowrap rounded-md border-2 border-navy px-2.5 py-1.5 text-xs font-black leading-4 text-navy ${past?'bg-white':'bg-saffron'}`}>{date}</div>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <p className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-1"><span>{type}</span>{past&&<span className="inline-flex items-center gap-1 whitespace-nowrap text-ink/55"><CheckCircle2 size={12}/>Completed</span>}</p>
        <h3 className="mt-2 text-2xl leading-tight">{title}</h3>
        {place&&<p className="mt-2 flex items-start gap-1 text-sm text-ink/70"><MapPin size={14} className="mt-0.5 shrink-0"/>{place}</p>}
        {description&&<p className="mt-2 line-clamp-3 text-sm leading-6 text-ink/75">{description}</p>}
        {extra.length>0&&<div className="mt-4 flex flex-wrap gap-2">{extra.map(src=><img key={src} src={resolveImage(src)} alt="" className="h-16 w-24 rounded-md border-2 border-navy bg-paper object-cover object-top"/>)}</div>}
        {link&&<a href={link} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-signal">Watch the session <ArrowRight size={14}/></a>}
      </div>
    </article>
    {open&&<div className="fixed inset-0 z-[80] flex items-end justify-center bg-navy/70 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={title} onClick={()=>setOpen(false)}>
      <div className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-md border-2 border-navy bg-white shadow-block" onClick={e=>e.stopPropagation()}>
        <div className="sticky top-0 flex items-start justify-between gap-3 border-b-2 border-navy bg-white px-5 py-4">
          <div className="min-w-0">
            <p className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-1"><span>{type}</span>{past&&<span className="inline-flex items-center gap-1 whitespace-nowrap text-ink/55"><CheckCircle2 size={12}/>Completed</span>}</p>
            <h3 className="mt-1 text-2xl leading-tight">{title}</h3>
          </div>
          <button type="button" onClick={()=>setOpen(false)} aria-label="Close" className="btn-outline shrink-0 !px-3 !py-2"><X size={16}/></button>
        </div>
        <div className="space-y-4 p-5">
          {pics.length>0?<div className="relative flex h-56 items-center justify-center overflow-hidden rounded-md border-2 border-navy bg-paper sm:h-72">
            <img src={resolveImage(pics[photo]||pics[0])} alt="" className="h-full w-full object-contain"/>
            {pics.length>1&&<>
              <button type="button" aria-label="Previous photo" onClick={()=>setPhoto(i=>(i-1+pics.length)%pics.length)} className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-navy bg-white text-navy shadow-block"><ChevronLeft size={18}/></button>
              <button type="button" aria-label="Next photo" onClick={()=>setPhoto(i=>(i+1)%pics.length)} className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-navy bg-white text-navy shadow-block"><ChevronRight size={18}/></button>
              <p className="absolute bottom-2 rounded-full border-2 border-navy bg-white px-2.5 py-0.5 text-xs font-bold text-navy">{photo+1} / {pics.length}</p>
            </>}
          </div>:<div className="flex flex-col items-center gap-2 rounded-md border-2 border-navy bg-paper py-10 text-navy/45"><ImageIcon size={28}/><p className="text-xs font-bold uppercase tracking-[.14em]">Photo coming soon</p></div>}
          <div className="flex flex-wrap items-center gap-4 text-sm text-ink/75">{date&&<span className="font-black text-navy">{date}</span>}{place&&<span className="inline-flex items-center gap-1"><MapPin size={14}/>{place}</span>}</div>
          {description&&<p className="whitespace-pre-line leading-7 text-ink/85">{description}</p>}
          {link&&<a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-signal">Watch the session <ArrowRight size={14}/></a>}
        </div>
      </div>
    </div>}
  </>
}
export function OpportunityCard({title,org,description,deadline='Rolling',kind='Internship',link,image,note}){
  const inner=<>{image&&<img src={resolveImage(image)} alt="" className="mb-4 h-36 w-full rounded-md border-2 border-navy object-cover"/>}<p className="eyebrow">{kind}</p><h3 className="mt-3 text-2xl leading-tight">{title}</h3><p className="mt-2 text-sm font-semibold text-navy/75">{org}</p>{description&&<p className="mt-2 text-sm leading-6 text-ink/75">{description}</p>}{note&&<p className="mt-2 text-xs font-bold text-[#8A6500]">{note}</p>}<div className="mt-6 flex items-center justify-between gap-3 border-t-2 border-navy/10 pt-4 text-sm font-bold text-navy"><span>{deadline}</span><ArrowUpRight className="shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1"/></div></>
  if(link)return <a href={link} target="_blank" rel="noopener noreferrer" className="card group flex flex-col justify-between p-6">{inner}</a>
  return <Link to={`/contact?topic=${encodeURIComponent(kind)}&title=${encodeURIComponent(title)}`} className="card group flex flex-col justify-between p-6">{inner}</Link>
}
export function DownloadCard({id,title,description,lang='English',format='PDF',file,note,downloads}){
  const href=file||'/downloads/placeholder.txt'
  const shareUrl=typeof window!=='undefined'?window.location.origin+href:href
  const [count,setCount]=useState(downloads)
  useEffect(()=>{if(typeof downloads==='number')setCount(downloads)},[downloads])
  async function save(){
    try{const result=await api.trackDownload(href);if(result&&typeof result.count==='number')setCount(result.count)}catch{}
    const a=document.createElement('a')
    a.href=href
    a.download=''
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
  return <article id={id||undefined} className="card flex scroll-mt-24 flex-col justify-between p-5">
    <div><h3 className="text-lg leading-snug">{title}</h3>{description&&<p className="mt-2 text-sm leading-6 text-ink/75">{description}</p>}{note&&<p className="mt-2 text-xs font-bold text-[#8A6500]">{note}</p>}</div>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-navy/10 pt-4">
      <div className="flex flex-wrap items-center gap-2"><span className="chip bg-paper text-[11px] text-navy">{lang}</span><span className="text-xs font-semibold text-ink/60">{format}</span>{typeof count==='number'&&<span className="text-xs font-semibold text-ink/60">{count} {count===1?'download':'downloads'}</span>}</div>
      <div className="flex gap-2">
        <a target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(title+' — free from StreetSmarter: '+shareUrl)}`} aria-label={'Share '+title+' on WhatsApp'} className="btn-outline !px-3 !py-2"><MessageCircle size={16}/></a>
        <a href={href} target="_blank" rel="noopener noreferrer" className="btn-outline !px-3 !py-2" aria-label={'Read '+title}><Eye size={16}/> Read</a>
        <button type="button" onClick={save} className="btn-primary !px-3 !py-2" aria-label={'Download '+title}><Download size={16}/></button>
      </div>
    </div>
  </article>
}
export function StepCard({num,title,copy,result,to,action}){return <article className="card flex flex-col justify-between p-6"><div><p className="num">{num}</p><h3 className="mt-5 text-2xl">{title}</h3><p className="mt-3 text-sm leading-6 text-ink/80">{copy}</p></div><div className="mt-6 border-t-2 border-navy/10 pt-4"><p className="text-sm font-semibold text-navy">You leave with: {result}</p>{to&&<Link to={to} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-signal hover:text-navy">{action} <ArrowRight size={15}/></Link>}</div></article>}
