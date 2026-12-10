import React, { useCallback, useEffect, useState } from 'react';
import { api } from './apiClient.js';
import HomePage from './pages/HomePage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HackathonsPage from './pages/HackathonsPage.jsx';
import TeamsPage from './pages/TeamsPage.jsx';
import ParticipantsPage from './pages/ParticipantsPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import EventDetailsPage from './pages/EventDetailsPage.jsx';

const routes=['home','login','signup','dashboard','hackathons','event-details','teams','participants','history','profile'];
const pageComponents={dashboard:DashboardPage,hackathons:HackathonsPage,'event-details':EventDetailsPage,teams:TeamsPage,participants:ParticipantsPage,history:HistoryPage,profile:ProfilePage};
const legacyRoutes={
 'index.html':'home',
 'login.html':'login',
 'signup.html':'signup',
 'student.html':'dashboard',
 'organizer.html':'dashboard',
 'hackathon.html':'hackathons',
 'hackathons.html':'hackathons',
 'generate_team.html':'teams',
 'check.html':'teams',
 'organizer-teams.html':'teams',
 'participants.html':'participants',
 'profile-organizer.html':'profile',
 'profile-student.html':'profile'
};
function initialPage(){
 const hashRoute=window.location.hash.slice(1).split('?')[0];
 if(routes.includes(hashRoute))return hashRoute;
 const legacyPage=window.location.pathname.split('/').pop().toLowerCase();
 return legacyRoutes[legacyPage]||'home';
}

export default function App(){
 const [user,setUser]=useState(()=>JSON.parse(sessionStorage.getItem('currentUser')||'null'));
 const [page,setPage]=useState(initialPage);
 const [selectedHackathonId,setSelectedHackathonId]=useState(()=>new URLSearchParams(window.location.hash.split('?')[1]||'').get('id'));
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [menuOpen,setMenuOpen]=useState(false);
 const go=(next,params={})=>{setPage(next);setSelectedHackathonId(params.eventId||null);location.hash=params.eventId?`${next}?id=${encodeURIComponent(params.eventId)}`:next;setNotice('');setMenuOpen(false)};
 useEffect(()=>{
  const syncPage=()=>{setPage(initialPage());setSelectedHackathonId(new URLSearchParams(window.location.hash.split('?')[1]||'').get('id'))};
  window.addEventListener('hashchange',syncPage);
  return()=>window.removeEventListener('hashchange',syncPage);
 },[]);
 const flash=useCallback(message=>{setNotice(message);window.scrollTo({top:0,behavior:'smooth'})},[]);
 const logout=()=>{sessionStorage.clear();setUser(null);go('home')};
 async function auth(e){
  e.preventDefault();setBusy(true);setNotice('');const form=new FormData(e.currentTarget);const body=Object.fromEntries(form.entries());
  if(page==='signup'&&body.password!==body.confirmPassword){flash('Passwords do not match.');setBusy(false);return}
  delete body.confirmPassword;
  try{const result=await api(page==='signup'?'/auth/signup':'/auth/login',{method:'POST',body:JSON.stringify(body)});
   if(result.token){sessionStorage.setItem('hackittToken',result.token);sessionStorage.setItem('currentUser',JSON.stringify(result.user));setUser(result.user);go('dashboard')}
   else{go('login');flash('Account created successfully. Log in to continue.')}
  }catch(error){flash(error.message)}finally{setBusy(false)}
 }
 const CurrentPage=pageComponents[page];
 return <><header className="nav"><a className="brand" onClick={()=>go('home')}>Hackitt</a><button type="button" className="mobile-menu-toggle outline" aria-label={menuOpen?'Close navigation':'Open navigation'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={()=>setMenuOpen(open=>!open)}>{menuOpen?'×':'☰'}</button><nav id="primary-navigation" className={menuOpen?'mobile-open':''}><a onClick={()=>go('home')}>Home</a><a href="#about" onClick={()=>setMenuOpen(false)}>About</a><a href="#features" onClick={()=>setMenuOpen(false)}>Features</a>{user&&<><a onClick={()=>go('dashboard')}>Dashboard</a><a onClick={()=>go('hackathons')}>Hackathons</a><a onClick={()=>go('teams')}>Teams</a>{user.role==='organizer'&&<a onClick={()=>go('participants')}>Participants</a>}{user.role==='student'&&<a onClick={()=>go('history')}>History</a>}<a onClick={()=>go('profile')}>Profile</a><a className="mobile-auth-link" onClick={logout}>Log out</a></>}{!user&&<><a className="mobile-auth-link" onClick={()=>go('login')}>Log in</a><a className="mobile-auth-link" onClick={()=>go('signup')}>Get started</a></>}</nav><div className="nav-actions">{user?<><span className="welcome">{user.firstName}</span><button className="outline" onClick={logout}>Log out</button></>:<><button className="outline" onClick={()=>go('login')}>Log in</button><button className="primary small" onClick={()=>go('signup')}>Get started</button></>}</div></header>
 <main>{notice&&<div className="notice" role="status" aria-live="polite">{notice}<button aria-label="Dismiss notification" onClick={()=>setNotice('')}>×</button></div>}
 {page==='home'?<HomePage user={user} onNavigate={go}/>:['login','signup'].includes(page)?<AuthPage page={page} busy={busy} onSubmit={auth} onNavigate={go}/>:user&&CurrentPage?<CurrentPage user={user} onNotice={flash} onNavigate={go} eventId={selectedHackathonId}/>:<section className="auth"><div className="auth-card"><p className="eyebrow">LOGIN REQUIRED</p><h1>Welcome to <span>Hackitt.</span></h1><p className="muted">Log in or create an account to open this page.</p><button className="primary" onClick={()=>go('login')}>Log in</button><button className="outline" onClick={()=>go('signup')}>Sign up</button></div></section>}
 </main><footer><span>© 2026 Hackitt. Built for Hackathons.</span></footer></>
}
