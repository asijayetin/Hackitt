export default function AuthPage({ page, busy, onSubmit, onNavigate }) {
  const isLogin = page === 'login';

  return <section className="auth">
    <div className="auth-card">
      <p className="eyebrow">{isLogin ? 'WELCOME BACK' : 'START BUILDING'}</p>
      <h1>{isLogin ? 'Login to' : 'Join'} <span>Hackitt.</span></h1>
      <p className="muted">
        {isLogin ? 'Enter your details to continue.' : 'Create an account for your hackathon journey.'}
      </p>

      <form onSubmit={onSubmit}>
        {!isLogin && <div className="row">
          <label>First name<input name="firstName" required /></label>
          <label>Last name<input name="lastName" required /></label>
        </div>}
        <label>Email address<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" minLength="6" required /></label>
        {!isLogin && <>
          <label>Confirm password<input name="confirmPassword" type="password" minLength="6" required /></label>
          <label>Account type<select name="role">
            <option value="student">Student</option>
            <option value="organizer">Organizer</option>
          </select></label>
          <label>Skill<input name="skill" placeholder="Frontend, Backend, Design..." /></label>
        </>}
        <button disabled={busy} className="primary full">
          {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
        </button>
      </form>

      <p className="muted center">
        {isLogin
          ? <>New to Hackitt? <a onClick={() => onNavigate('signup')}>Sign up</a></>
          : <>Already registered? <a onClick={() => onNavigate('login')}>Log in</a></>}
      </p>
    </div>
  </section>;
}
