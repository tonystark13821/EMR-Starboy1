import { useState } from 'react'

function Login() {
  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <h2>Hospital Login</h2>
      <form>
        <div style={{ marginBottom: '10px' }}>
          <label>Username:</label><br/>
          <input type="text" placeholder="Enter username" style={{ width: '100%', padding: '8px' }} />
        </div>
        
        <div style={{ marginBottom: '10px' }}>
          <label>Password:</label><br/>
          <input type="password" placeholder="Enter password" style={{ width: '100%', padding: '8px' }} />
        </div>

        <button type="submit" style={{ padding: '10px 20px', cursor: 'pointer' }}>
          Login
        </button>
      </form>
    </div>
  )
}

export default Login