import {useState} from 'react'

const key = 'kcs.sentinel.attendance.theme'
function preference() {
  try { return localStorage.getItem(key) === 'light' ? 'light' : 'dark' }
  catch { return 'dark' }
}
function setTheme(day:boolean) {
  document.documentElement.dataset.sentinelTheme=day?'light':'dark'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',day?'#ece8ef':'#201927')
}
setTheme(preference()==='light')

export default function ThemeSwitch({fr}:{fr:boolean}) {
  const [light,setLight]=useState(()=>document.documentElement.dataset.sentinelTheme==='light')
  const title=light?(fr?'Mode lune':'Dark mode'):(fr?'Mode soleil':'Light mode')
  return <button type="button" className="sr-theme-toggle" title={title} aria-label={title}
    onClick={()=>{
      setTheme(!light)
      setLight(!light)
      try{localStorage.setItem(key,light?'dark':'light')}catch{/* The preference still applies for this window. */}
    }}>
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {light?<path d="M20.6 14.1A9 9 0 0 1 9.9 3.4a9 9 0 1 0 10.7 10.7Z"/>:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>}
    </svg>
  </button>
}
