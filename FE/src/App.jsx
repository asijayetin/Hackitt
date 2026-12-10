import React, { useCallback, useEffect, useState } from 'react';
import { api } from './apiClient.js';
import Workspace from './Workspace.jsx';

const routes=['home','login','signup','dashboard','hackathons','teams','participants','history','profile'];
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
 const hashRoute=window.location.hash.slice(1);
 if(routes.includes(hashRoute))return hashRoute;
 const legacyPage=window.location.pathname.split('/').pop().toLowerCase();
 return legacyRoutes[legacyPage]||'home';
}

export default function App(){
 const [user,setUser]=useState(()=>JSON.parse(sessionStorage.getItem('currentUser')||'null'));
 const [page,setPage]=useState(initialPage);
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [menuOpen,setMenuOpen]=useState(false);
 const go=next=>{setPage(next);location.hash=next;setNotice('');setMenuOpen(false)};
 useEffect(()=>{
  const syncPage=()=>setPage(initialPage());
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
 return <><header className="nav"><a className="brand" onClick={()=>go('home')}>Hackitt</a><button type="button" className="mobile-menu-toggle outline" aria-label={menuOpen?'Close navigation':'Open navigation'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={()=>setMenuOpen(open=>!open)}>{menuOpen?'×':'☰'}</button><nav id="primary-navigation" className={menuOpen?'mobile-open':''}><a onClick={()=>go('home')}>Home</a><a href="#about" onClick={()=>setMenuOpen(false)}>About</a><a href="#features" onClick={()=>setMenuOpen(false)}>Features</a>{user&&<><a onClick={()=>go('dashboard')}>Dashboard</a><a onClick={()=>go('hackathons')}>Hackathons</a><a onClick={()=>go('teams')}>Teams</a>{user.role==='organizer'&&<a onClick={()=>go('participants')}>Participants</a>}{user.role==='student'&&<a onClick={()=>go('history')}>History</a>}<a onClick={()=>go('profile')}>Profile</a><a className="mobile-auth-link" onClick={logout}>Log out</a></>}{!user&&<><a className="mobile-auth-link" onClick={()=>go('login')}>Log in</a><a className="mobile-auth-link" onClick={()=>go('signup')}>Get started</a></>}</nav><div className="nav-actions">{user?<><span className="welcome">{user.firstName}</span><button className="outline" onClick={logout}>Log out</button></>:<><button className="outline" onClick={()=>go('login')}>Log in</button><button className="primary small" onClick={()=>go('signup')}>Get started</button></>}</div></header>
 <main>{notice&&<div className="notice" role="status" aria-live="polite">{notice}<button aria-label="Dismiss notification" onClick={()=>setNotice('')}>×</button></div>}
 {page==='home'?<><section className="hero"><div className="hero-content"><p className="eyebrow">HACKATHON TEAM FORMATION PLATFORM</p><h1>Build Better Teams.<span>Hack Smarter.</span></h1><p className="lead">Hackitt helps hackathon organizers create balanced teams by intelligently distributing participants according to their skills.</p><div className="hero-buttons"><button className="primary" onClick={()=>go(user?'hackathons':'signup')}>Get Started</button><button className="outline" onClick={()=>document.getElementById('features').scrollIntoView({behavior:'smooth'})}>Explore Features</button></div></div></section><section className="about section" id="about"><p className="eyebrow">ABOUT HACKITT</p><h2>Turn individual skills into <span>powerful teams.</span></h2><p className="section-description">Hackitt is a skill-based team formation platform designed for hackathons. Participants showcase their skills while organizers generate balanced teams automatically.</p></section><section className="features" id="features"><p className="eyebrow">FEATURES</p><h2>Everything you need to <span>build balanced teams.</span></h2><div className="feature-grid"><article><span>01</span><h3>Skill-Based Matching</h3><p>Participants select their technical and creative skills to help create well-balanced teams.</p></article><article><span>02</span><h3>Smart Team Generation</h3><p>Our greedy balancing algorithm distributes participants while minimizing skill imbalance.</p></article><article><span>03</span><h3>Organizer Control</h3><p>Organizers can generate, re-shuffle and manage hackathon teams efficiently.</p></article></div></section></>:['login','signup'].includes(page)?<section className="auth"><div className="auth-card"><p className="eyebrow">{page==='login'?'WELCOME BACK':'START BUILDING'}</p><h1>{page==='login'?'Login to':'Join'} <span>Hackitt.</span></h1><p className="muted">{page==='login'?'Enter your details to continue.':'Create an account for your hackathon journey.'}</p><form onSubmit={auth}>{page==='signup'&&<div className="row"><label>First name<input name="firstName" required/></label><label>Last name<input name="lastName" required/></label></div>}<label>Email address<input name="email" type="email" required/></label><label>Password<input name="password" type="password" minLength="6" required/></label>{page==='signup'&&<><label>Confirm password<input name="confirmPassword" type="password" minLength="6" required/></label><label>Account type<select name="role"><option value="student">Student</option><option value="organizer">Organizer</option></select></label><label>Skill<input name="skill" placeholder="Frontend, Backend, Design..."/></label></>}<button disabled={busy} className="primary full">{busy?'Please wait…':page==='login'?'Log in':'Create account'}</button></form><p className="muted center">{page==='login'?<>New to Hackitt? <a onClick={()=>go('signup')}>Sign up</a></>:<>Already registered? <a onClick={()=>go('login')}>Log in</a></>}</p></div></section>:user?<Workspace section={page} user={user} onNotice={flash} onNavigate={go}/>:<section className="auth"><div className="auth-card"><p className="eyebrow">LOGIN REQUIRED</p><h1>Welcome to <span>Hackitt.</span></h1><p className="muted">Log in or create an account to open this page.</p><button className="primary" onClick={()=>go('login')}>Log in</button><button className="outline" onClick={()=>go('signup')}>Sign up</button></div></section>}
 </main><footer><span>© 2026 Hackitt. Built for Hackathons.</span></footer></>
}
