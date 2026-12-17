import { useEffect, useLayoutEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Navbar, Footer } from './components/layout/Shell'
import { Home, About, Team, Learning, LessonDetail, Schemes, Contribute, Events, UpdateDetail, Downloads, FAQ, Contact, Quiz, SearchResults, Admin, Impact } from './pages/Pages'
import { api } from './lib/api'
function Unsubscribe(){
  const [message,setMessage]=useState('Removing your reminder…')
  useEffect(()=>{
    const token=new URLSearchParams(window.location.search).get('token')||''
    api.unsubscribeReminder(token).then(()=>setMessage("You're unsubscribed. We won't send this birthday reminder again.")).catch(err=>setMessage(err.message))
  },[])
  return <section className="section max-w-xl"><p className="eyebrow">Email</p><h1 className="mt-2 text-4xl">Birthday reminder</h1><p className="mt-4 text-lg leading-8 text-ink/80">{message}</p></section>
}
const routes = [['/',Home],['/about',About],['/team',Team],['/blog',Learning],['/schemes',Schemes],['/contribute',Contribute],['/volunteer',()=><Navigate to="/contribute" replace/>],['/events',Events],['/impact',Impact],['/updates',()=><Navigate to="/schemes" replace/>],['/learn',Downloads],['/faq',FAQ],['/contact',Contact],['/quiz',Quiz],['/search',SearchResults],['/unsubscribe',Unsubscribe],['/updates/:slug',UpdateDetail],['/blog/:slug',LessonDetail]]
let visitTracked = false
function ScrollToTop(){
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (hash) return
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}
function SiteShell(){
  useEffect(()=>{if(!visitTracked){visitTracked=true;api.trackVisit()}},[])
  return <><Navbar/><main>{routes.map(([p,C])=><Routes key={p}><Route path={p} element={<C/>}/></Routes>)}</main><Footer/></>
}
export default function App(){return <><ScrollToTop/><Routes><Route path="/admin" element={<Admin/>}/><Route path="*" element={<SiteShell/>}/></Routes></>}
