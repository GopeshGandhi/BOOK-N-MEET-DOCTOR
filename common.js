async function api(path, options={}){
  const token = localStorage.getItem('token');
  const res = await fetch(path, { headers: { 'Content-Type':'application/json', ...(token?{ Authorization: `Bearer ${token}` }: {}) }, credentials:'include', ...options });
  if (!res.ok) {
    try { return await res.json(); } catch { return { message: res.statusText } }
  }
  try { return await res.json(); } catch { return {} }
}

function guard(expectedRole){
  const token = localStorage.getItem('token');
  if (!token) { location.href = '/login.html'; return; }
  // Lightweight decode without verify; for routing purposes only
  const payload = JSON.parse(atob(token.split('.')[1]||'{}'));
  if (expectedRole && payload.role !== expectedRole) {
    if (payload.role === 'admin') location.href = '/admin.html';
    else if (payload.role === 'doctor') location.href = '/doctor.html';
    else location.href = '/patient.html';
  }
}


